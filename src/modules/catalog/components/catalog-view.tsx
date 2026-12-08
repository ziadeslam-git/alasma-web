import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { formatNumber } from '@/shared/lib/format';
import { ButtonLink } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Pagination } from '@/shared/ui/pagination';

import type { CatalogData, CategoryNode } from '../types';
import { buildCatalogHref, clearFilters, countActiveFilters, withPage } from '../url/catalog-href';
import type { CatalogParams } from '../url/catalog-params';
import { ActiveFilterChips } from './active-filter-chips';
import { BookGrid } from './book-grid';
import styles from './catalog-view.module.css';
import { FilterPanel } from './filter-panel';
import { SearchEmptyCard } from './search-empty-card';
import { SortSelect } from './sort-select';

export type CatalogViewProps = {
  basePath?: string;
  data: CatalogData;
  isLoading?: boolean;
  params: CatalogParams;
  hideCategory?: boolean;
  hidePublisher?: boolean;
  heading?: string;
};

function findCategoryName(
  nodes: readonly CategoryNode[],
  slug: string | undefined,
): string | undefined {
  if (!slug) {
    return undefined;
  }

  for (const node of nodes) {
    if (node.slug === slug || String(node.id) === slug) {
      return node.name;
    }
    const childMatch = findCategoryName(node.children, slug);
    if (childMatch) {
      return childMatch;
    }
  }

  return undefined;
}

function resolveHeadingText(categories: readonly CategoryNode[], params: CatalogParams): string {
  const text = messages.catalog.page;
  const categoryName = findCategoryName(categories, params.category);
  if (categoryName) {
    return categoryName;
  }
  if (params.q) {
    return text.searchHeading.replace('{query}', params.q);
  }
  return text.heading;
}

// Server Component assembling the public catalog page (/books): filter sidebar / mobile drawer, header with active
// category or search title, result count, sort select, active filter chips, book grid or empty/invalid/error states,
// and pagination. Does not render a <main> because SiteShell owns the page's single <main>.
export function CatalogView({
  basePath = routes.books,
  data,
  isLoading = false,
  params,
  hideCategory = false,
  hidePublisher = false,
  heading,
}: CatalogViewProps) {
  const text = messages.catalog.page;
  const { books, options } = data;
  // /books?q= wears the Search and SearchEmpty frames: the title stays the search even with a category filter (it
  // shows as a chip, as in the frame). The store and the category pages are untouched.
  const isSearch = basePath === routes.books && heading === undefined && params.q !== undefined;
  const isSearchEmpty = isSearch && !isLoading && books.status === 'empty';
  const searchTemplate = isSearchEmpty ? text.searchEmptyHeading : text.searchHeading;
  const headingText = isSearch
    ? searchTemplate.replace('{query}', params.q ?? '')
    : (heading ?? resolveHeadingText(options.categories, params));
  const gridLayout = isSearch ? 'search' : 'store';
  const hasActiveCriteria = countActiveFilters(params) > 0 || params.q !== undefined;
  const resetHref = buildCatalogHref(basePath, { ...clearFilters(params), q: undefined });
  const retryHref = buildCatalogHref(basePath, params);
  const headingId = isLoading ? 'catalog-heading-loading' : 'catalog-heading';
  const shouldShowResultCount = !isLoading && (books.status === 'ok' || books.status === 'empty');

  return (
    <div className={styles.container}>
      <div className={isSearch ? `${styles.layout} ${styles.search}` : styles.layout}>
        <div className={styles.filterColumn}>
          <FilterPanel
            hideCategory={hideCategory}
            hidePublisher={hidePublisher}
            basePath={basePath}
            options={options}
            params={params}
            resultCount={shouldShowResultCount ? books.totalCount : undefined}
          />
        </div>

        <section aria-labelledby={headingId} className={styles.results}>
          <header className={styles.topBar}>
            <div className={styles.headingGroup}>
              {/* The loading skeleton is streamed into the HTML next to the real page, so it shows the title as plain
                  text: one <h1> and one #catalog-heading per document (Task 79). */}
              {isLoading ? (
                <p className={styles.heading} id={headingId}>
                  {headingText}
                </p>
              ) : (
                <h1 className={styles.heading} id={headingId}>
                  {headingText}
                </h1>
              )}
              {isSearchEmpty ? (
                <p className={styles.resultCount}>{text.searchEmptyHits}</p>
              ) : shouldShowResultCount ? (
                <p className={styles.resultCount} data-testid="catalog-result-count">
                  {text.resultsCount.replace('{count}', formatNumber(books.totalCount))}
                  {isSearch ? (
                    <>
                      {' '}
                      <mark className={styles.mark}>{text.searchHitsMark}</mark>{' '}
                      {text.searchHitsRest}
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>

            <div className={styles.controlsBar}>
              <SortSelect basePath={basePath} params={params} />
            </div>
          </header>

          <ActiveFilterChips
            hideCategory={hideCategory}
            basePath={basePath}
            options={options}
            params={params}
          />

          <h2 className={styles.srOnly} id="catalog-results-heading">
            {text.resultsAriaLabel}
          </h2>

          {isLoading ? (
            <BookGrid isLoading items={[]} layout={gridLayout} />
          ) : books.status === 'ok' ? (
            <>
              <BookGrid items={books.items} layout={gridLayout} />
              {books.totalPages > 1 ? (
                <div className={styles.paginationWrap}>
                  <Pagination
                    buildHref={(page) => buildCatalogHref(basePath, withPage(params, page))}
                    label={text.pagination.label}
                    nextLabel={text.pagination.next}
                    page={books.page}
                    previousLabel={text.pagination.previous}
                    totalPages={books.totalPages}
                  />
                </div>
              ) : null}
            </>
          ) : books.status === 'empty' ? (
            isSearch ? (
              <SearchEmptyCard />
            ) : hasActiveCriteria ? (
              <EmptyState
                action={
                  <ButtonLink href={resetHref} variant="outline">
                    {text.resetFilters}
                  </ButtonLink>
                }
                description={text.filteredEmptyDescription}
                icon="search"
                title={text.filteredEmptyTitle}
                variant="search"
              />
            ) : (
              <BookGrid items={[]} />
            )
          ) : books.status === 'invalid' ? (
            <EmptyState
              action={
                <ButtonLink href={resetHref} variant="primary">
                  {text.resetFilters}
                </ButtonLink>
              }
              description={text.invalidFiltersDescription}
              icon="filter"
              title={text.invalidFiltersTitle}
              variant="search"
            />
          ) : (
            <EmptyState
              action={
                <ButtonLink href={retryHref} variant="outline">
                  {text.retry}
                </ButtonLink>
              }
              description={text.errorDescription}
              icon="help"
              title={text.errorTitle}
              variant="error"
            />
          )}
        </section>
      </div>
    </div>
  );
}

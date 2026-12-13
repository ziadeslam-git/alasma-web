'use client';

import { useMemo } from 'react';

import messages from '@/i18n/messages/ar.json';

import { withFilter } from '../url/catalog-href';
import { CATALOG_LANGUAGES, type CatalogParams } from '../url/catalog-params';
import { buildSelectOptions } from '../url/select-options';
import type { FilterOptions } from '../types';
import { FilterGroup } from './filter-group';
import { FilterOption } from './filter-option';
import { FilterRadioList } from './filter-radio-list';
import { PriceRangeFilter } from './price-range-filter';
import { SoonFilterGroups } from './soon-filter-groups';

export type FilterFieldsProps = {
  onChange: (next: CatalogParams) => void;
  options: FilterOptions;
  params: CatalogParams;
  priceDebounceMs?: number;
  hideCategory?: boolean;
  hidePublisher?: boolean;
};

// Every filter group of the design, controlled by `params`. The sidebar feeds it the URL; the mobile sheet feeds it a
// draft. It never reads or writes the URL itself.
export function FilterFields({
  onChange,
  options,
  params,
  priceDebounceMs,
  hideCategory = false,
  hidePublisher = false,
}: FilterFieldsProps) {
  const text = messages.catalog.filters;
  const groups = text.groups;
  const selectOptions = useMemo(() => buildSelectOptions(options), [options]);

  return (
    <div>
      {!hideCategory ? (
        <FilterGroup title={groups.category}>
          <FilterRadioList
            allLabel={groups.categoryAll}
            onChange={(category) => onChange(withFilter(params, { category }))}
            options={selectOptions.categories}
            value={params.category}
          />
        </FilterGroup>
      ) : null}
      <FilterGroup title={groups.author}>
        <FilterRadioList
          allLabel={groups.authorAll}
          onChange={(author) => onChange(withFilter(params, { author }))}
          options={selectOptions.authors}
          search={{ label: groups.authorSearch, noMatchLabel: groups.authorNone }}
          value={params.author}
        />
      </FilterGroup>
      <FilterGroup title={groups.price}>
        <PriceRangeFilter
          debounceMs={priceDebounceMs}
          maxPrice={params.maxPrice}
          minPrice={params.minPrice}
          onApply={(range) => onChange(withFilter(params, range))}
        />
      </FilterGroup>
      <FilterGroup title={groups.language}>
        {/* The frame's checkboxes. The API takes one language, so ticking one unticks the other. */}
        {CATALOG_LANGUAGES.map((language) => (
          <FilterOption
            checked={params.language === language}
            key={language}
            kind="checkbox"
            label={groups.languages[language]}
            onChange={() =>
              onChange(
                withFilter(params, {
                  language: params.language === language ? undefined : language,
                }),
              )
            }
          />
        ))}
      </FilterGroup>
      <FilterGroup title={groups.availability}>
        <FilterOption
          checked={params.inStock}
          kind="checkbox"
          label={groups.inStock}
          onChange={() => onChange(withFilter(params, { inStock: !params.inStock }))}
        />
        <FilterOption
          checked={params.hasDiscount}
          kind="checkbox"
          label={groups.hasDiscount}
          onChange={() => onChange(withFilter(params, { hasDiscount: !params.hasDiscount }))}
        />
      </FilterGroup>
      {!hidePublisher ? (
        <FilterGroup title={groups.publisher}>
          <FilterRadioList
            allLabel={groups.publisherAll}
            onChange={(publisher) => onChange(withFilter(params, { publisher }))}
            options={selectOptions.publishers}
            value={params.publisher}
          />
        </FilterGroup>
      ) : null}
      <SoonFilterGroups />
    </div>
  );
}

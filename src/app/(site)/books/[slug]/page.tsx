import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { buildBookBreadcrumbJsonLd, buildBookJsonLd, buildBookMetadata } from '@/modules/books-seo';
import { BookDetailsView, BookQuotes, getBook, normalizeBookSlug } from '@/modules/catalog';
import { BookReviews } from '@/modules/reviews';
import { JsonLd } from '@/shared/seo';
import { Skeleton } from '@/shared/ui/skeleton';

import { AuthorWorks } from './author-works';
import { BookBundle } from './book-bundle';
import { RelatedBooks } from './related-books';

export const revalidate = 600;

// Generate slugs on demand and allow ISR without a pre-built list.
export async function generateStaticParams() {
  return [];
}

type BookPageProps = {
  params: Promise<{ slug: string }>;
};

async function resolveBook(params: BookPageProps['params']) {
  let rawSlug: string | undefined;
  try {
    const resolved = await params;
    rawSlug = resolved.slug;
  } catch {
    notFound();
  }

  const slug = normalizeBookSlug(rawSlug);
  if (!slug) {
    notFound();
  }

  const result = await getBook(slug);
  if (result.kind === 'notFound') {
    notFound();
  }

  return { slug, book: result.book };
}

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { book } = await resolveBook(params);
  return buildBookMetadata(book);
}

export default async function BookPage({ params }: BookPageProps) {
  const { slug, book } = await resolveBook(params);
  const mainAuthor = book.authors.find((a) => (a.role === 'Author' || !a.role) && a.pageSlug);

  return (
    <>
      <JsonLd data={buildBookJsonLd(book)} />
      <JsonLd data={buildBookBreadcrumbJsonLd(book)} />
      <BookDetailsView
        book={book}
        otherWorks={
          <>
            <Suspense fallback={null}>
              <BookBundle slug={slug} />
            </Suspense>
            {mainAuthor?.pageSlug ? (
              <Suspense fallback={<Skeleton shape="card" />}>
                <AuthorWorks
                  authorName={mainAuthor.name}
                  authorSlug={mainAuthor.pageSlug}
                  slug={slug}
                />
              </Suspense>
            ) : null}
          </>
        }
      >
        <Suspense fallback={null}>
          <BookQuotes slug={slug} />
        </Suspense>
        <Suspense fallback={<Skeleton shape="card" />}>
          <BookReviews
            bookId={book.id}
            ratingAverage={book.ratingAverage ?? null}
            ratingCount={book.ratingCount}
            slug={slug}
          />
        </Suspense>
        <Suspense fallback={<Skeleton shape="card" />}>
          <RelatedBooks slug={slug} />
        </Suspense>
      </BookDetailsView>
    </>
  );
}

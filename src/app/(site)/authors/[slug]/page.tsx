import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import messages from '@/i18n/messages/ar.json';
import { AuthorBooksStat, AuthorView, getAuthor, getAuthorBooks } from '@/modules/authors';
import { trimBookDescription } from '@/modules/books-seo';
import { BookGrid, normalizeSlug } from '@/modules/catalog';
import { authorRoute } from '@/shared/config/routes';
import { buildPageMetadata } from '@/shared/seo';
import { Skeleton } from '@/shared/ui/skeleton';

// The database column is 200 characters even though the backend validator allows 350.
export const MAX_AUTHOR_SLUG_LENGTH = 200;
export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}
type Props = { params: Promise<{ slug: string }> };
async function resolveAuthor(params: Props['params']) {
  let raw: string;
  try {
    raw = (await params).slug;
  } catch {
    notFound();
  }
  const slug = normalizeSlug(raw, MAX_AUTHOR_SLUG_LENGTH);
  if (!slug) notFound();
  const author = await getAuthor(slug);
  if (!author) notFound();
  return author;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await resolveAuthor(params);
  const bio = author.shortBio ?? author.fullBio;
  const description = trimBookDescription(bio, messages.seo.authorFallbackDescription);

  return buildPageMetadata({
    title: author.name,
    description,
    path: authorRoute(author.slug),
    image: author.photoUrl,
  });
}
async function Books({ slug }: { slug: string }) {
  return <BookGrid items={(await getAuthorBooks(slug)).items} />;
}
async function BooksStat({ slug }: { slug: string }) {
  return <AuthorBooksStat total={(await getAuthorBooks(slug)).total} />;
}
export default async function AuthorPage({ params }: Props) {
  const author = await resolveAuthor(params);
  return (
    <AuthorView
      author={author}
      stat={
        <Suspense fallback={null}>
          <BooksStat slug={author.slug} />
        </Suspense>
      }
    >
      <Suspense fallback={<Skeleton shape="card" />}>
        <Books slug={author.slug} />
      </Suspense>
    </AuthorView>
  );
}

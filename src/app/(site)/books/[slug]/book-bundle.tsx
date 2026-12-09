import { BoughtTogether, getBundles } from '@/modules/offers';

// The first active bundle that holds this book. No bundle, no section.
export async function BookBundle({ slug }: { slug: string }) {
  const { items } = await getBundles();
  const bundle = items.find((entry) => entry.books.some((item) => item.book.slug === slug));

  return bundle ? <BoughtTogether bundle={bundle} /> : null;
}

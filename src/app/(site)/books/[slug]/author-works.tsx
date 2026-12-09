import { AuthorWorksSection, getAuthorBooks } from '@/modules/catalog';

type AuthorWorksProps = { authorName: string; authorSlug: string; slug: string };

export async function AuthorWorks({ authorName, authorSlug, slug }: AuthorWorksProps) {
  const books = await getAuthorBooks(authorSlug, slug);

  if (books.length === 0) {
    return null;
  }

  return <AuthorWorksSection authorName={authorName} authorSlug={authorSlug} books={books} />;
}

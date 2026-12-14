import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { AuthorLinks } from './author-links';

describe('AuthorLinks', () => {
  it('draws a named link per network and leaves out anything that is not a web address', () => {
    render(
      <AuthorLinks
        links={JSON.stringify({
          facebook: 'https://facebook.com/a',
          website: 'https://a.test',
          x: 'javascript:alert(1)',
        })}
      />,
    );

    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      messages.authors.links.facebook,
      messages.authors.links.website,
    ]);
  });

  it('draws nothing for a broken value', () => {
    const { container } = render(<AuthorLinks links="not json" />);

    expect(container).toBeEmptyDOMElement();
  });
});

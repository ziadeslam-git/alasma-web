import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { axe } from '@/test/axe';

import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  it('renders a GET search form with the q field and the guest avatar', () => {
    render(<SiteHeader />);

    const search = screen.getByRole('search');
    expect(search).toHaveAttribute('action', '/books');
    expect(search).toHaveAttribute('method', 'get');
    expect(screen.getByRole('searchbox', { name: messages.site.search.label })).toHaveAttribute(
      'name',
      'q',
    );
    expect(screen.getByRole('link', { name: messages.site.header.login })).toHaveAttribute(
      'href',
      '/login',
    );
    // the frame shows one avatar: registration is offered on the login page
    expect(screen.queryByRole('link', { name: messages.site.header.register })).toBeNull();
  });

  it('keeps deferred header actions inert and makes the skip link first', () => {
    const { container } = render(<SiteHeader />);
    const firstFocusable = container.querySelector('a, button, input');

    expect(firstFocusable).toHaveAttribute('href', '#main-content');
    // Task 91: the wishlist heart is live, so the header links it to the wishlist page
    expect(container.querySelector('header [data-feature="wishlist-heart"]')).toBeNull();
    expect(screen.getByLabelText(messages.site.header.wishlist).closest('a')).toHaveAttribute(
      'href',
      '/account/wishlist',
    );
    expect(screen.getByRole('link', { name: messages.site.header.cart })).toHaveAttribute(
      'href',
      '/cart',
    );
    // the bell and the language switch are not in the design's header, so they are not rendered at all
    expect(document.querySelector('[data-feature="notifications-center"]')).toBeNull();
    expect(document.querySelector('[data-feature="language-switch-en"]')).toBeNull();
    expect(screen.getByAltText(messages.site.brand)).toHaveAttribute('src', '/logo-alasma.svg');
    expect(screen.getByRole('link', { name: messages.site.header.authors })).toHaveAttribute(
      'href',
      '/authors',
    );
    // Task 58: the categories index left the top bar (it is in the footer and the mobile menu)
    expect(screen.queryByRole('link', { name: messages.site.header.categories })).toBeNull();
    // Task 62: soon destinations are left out of the header navigation, not shown dimmed with a badge
    const nav = screen.getByRole('navigation', { name: messages.site.header.home });
    expect(nav.querySelector('[data-feature]')).toBeNull();
    expect(nav.querySelector('[data-soon-badge]')).toBeNull();
    expect(within(nav).getByRole('link', { name: messages.site.header.events })).toHaveAttribute(
      'href',
      '/events',
    );
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      messages.site.header.home,
      messages.site.header.store,
      messages.site.header.library,
      messages.site.header.bestSellers,
      messages.site.header.offers,
      messages.site.header.authors,
      messages.site.header.events,
      messages.site.header.quote,
      messages.site.header.publishPackages,
    ]);
  });

  it('leaves unfinished destinations out of the mobile menu', async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    await user.click(screen.getByRole('button', { name: messages.site.header.menu }));

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('link', { name: messages.site.header.authors }),
    ).toHaveAttribute('href', '/authors');
    expect(within(dialog).getByRole('link', { name: messages.site.footer.about })).toHaveAttribute(
      'href',
      '/pages/about',
    );
    expect(
      within(dialog).getByRole('link', { name: messages.site.header.categories }),
    ).toHaveAttribute('href', '/categories');
    // Task 62: the menu leaves soon destinations out too
    expect(
      within(dialog).getByRole('link', { name: messages.site.header.publishPackages }),
    ).toHaveAttribute('href', '/publish');
  });

  it('shows the quick tiles first in the mobile menu: account slot, wishlist, cart with its count', async () => {
    const user = userEvent.setup();
    render(
      <SiteHeader cartBadge={<span>3</span>} menuAccountTile={<a href="/login">account tile</a>} />,
    );
    await user.click(screen.getByRole('button', { name: messages.site.header.menu }));
    const links = within(screen.getByRole('dialog')).getAllByRole('link');
    expect(links[0]).toHaveTextContent('account tile');
    expect(links[1]).toHaveTextContent(messages.site.header.wishlist);
    expect(links[2]).toHaveTextContent(messages.site.header.cart);
    expect(links[2]).toHaveTextContent('3');
  });

  it('puts the menuAccount slot above the menu links (after the tiles), and adds nothing without it (Task 75)', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<SiteHeader menuAccount={<a href="/login">guest entry</a>} />);
    await user.click(screen.getByRole('button', { name: messages.site.header.menu }));
    const links = within(screen.getByRole('dialog')).getAllByRole('link');
    const entry = links.findIndex((link) => link.textContent === 'guest entry');
    const books = links.findIndex((link) => link.getAttribute('href') === '/books');
    expect(entry).toBeGreaterThanOrEqual(0);
    expect(entry).toBeLessThan(books);
    unmount();

    render(<SiteHeader />);
    await user.click(screen.getByRole('button', { name: messages.site.header.menu }));
    expect(within(screen.getByRole('dialog')).queryByText('guest entry')).toBeNull();
  });

  it('has no account link in the mobile menu unless a slot adds it, and puts menuFooter at the bottom (Task 84)', async () => {
    const user = userEvent.setup();
    render(<SiteHeader menuFooter={<button type="button">footer action</button>} />);
    await user.click(screen.getByRole('button', { name: messages.site.header.menu }));
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).queryByRole('link', { name: messages.account.title })).toBeNull();
    const links = within(dialog).getAllByRole('link');
    const footer = within(dialog).getByRole('button', { name: 'footer action' });
    expect(
      links[links.length - 1]!.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('uses an account slot instead of the guest avatar', () => {
    render(<SiteHeader accountArea={<span>Account menu</span>} />);

    expect(screen.getByText('Account menu')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: messages.site.header.login }),
    ).not.toBeInTheDocument();
  });

  it('lists the mobile menu in the frame order, with "where to find" inert (Task 58)', async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    await user.click(screen.getByRole('button', { name: messages.site.header.menu }));
    const nav = within(screen.getByRole('dialog')).getByRole('navigation', {
      name: messages.site.header.menu,
    });

    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      messages.site.header.home,
      messages.site.header.store,
      messages.site.header.library,
      messages.site.header.bestSellers,
      messages.site.header.offers,
      messages.site.header.authors,
      messages.site.header.events,
      messages.site.header.quote,
      messages.site.header.publishPackages,
      messages.site.header.categories,
      messages.site.footer.about,
      messages.site.footer.shippingPolicies,
    ]);
    const soon = nav.querySelector('[data-feature="where-to-find"]');
    expect(soon).toHaveAttribute('inert');
    expect(soon).toHaveTextContent(messages.site.header.whereToFind);
    expect(soon).toHaveTextContent(messages.site.soon);
    expect(soon?.querySelector('a')).toBeNull();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<SiteHeader />);

    expect(await axe(container)).toHaveNoViolations();
  });
});

import messages from '@/i18n/messages/ar.json';

import { parseAuthorLinks, type AuthorNetwork } from '../lib/author-links';
import styles from './author-links.module.css';

// The platforms' own marks on a 24x24 grid. "website" is a globe.
const MARKS: Record<AuthorNetwork, string> = {
  facebook:
    'M14 22v-8h2.7l.4-3.2H14V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.3-.1-2.5-.1-2.500 0-4.100 1.500-4.100 4.200v2.400H8V14h2.700v8z',
  instagram:
    'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm5 2.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zm0 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zm5-3a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z',
  tiktok:
    'M14 3h3c.2 2 1.600 3.600 4 4v3c-1.500 0-2.900-.5-4-1.300V15a6 6 0 1 1-6-6h.7v3.100a3 3 0 1 0 2.300 2.900z',
  snapchat:
    'M12 3c3 0 5 2.200 5 5.200v2c.4.200 1 0 1.500.200.700.300.600 1.100-.2 1.500-.5.300-1.200.400-1.100 1 .500 1.600 2 2.900 3.600 3.300.300.100.300.500 0 .700-.6.400-1.500.500-2 .600-.2.300 0 1-.6 1.100-.6.100-1.500-.3-2.500 0-1.100.400-2 1.700-3.700 1.700s-2.600-1.300-3.700-1.700c-1-.3-1.900.100-2.500 0-.6-.1-.4-.8-.6-1.100-.5-.1-1.400-.2-2-.6-.3-.2-.3-.6 0-.7 1.600-.4 3.100-1.700 3.600-3.3.100-.6-.6-.7-1.100-1-.8-.4-.9-1.200-.2-1.5.500-.2 1.100 0 1.500-.2v-2C7 5.200 9 3 12 3z',
  x: 'M17.500 3h3.100l-6.800 7.800L22 21h-6.300l-4.900-6.400L5.200 21H2.100l7.300-8.300L1.700 3h6.400l4.400 5.900zm-1.100 16.200h1.700L7.300 4.700H5.500z',
  youtube:
    'M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.300 5 12 5 12 5s-6.300 0-7.800.400a2.500 2.500 0 0 0-1.800 1.800C2 8.700 2 12 2 12s0 3.300.400 4.800a2.500 2.500 0 0 0 1.800 1.800C5.700 19 12 19 12 19s6.300 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800c.4-1.5.400-4.800.4-4.8s0-3.300-.4-4.800zM10 15V9l5.200 3z',
  website:
    'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-7.900 11a8 8 0 0 0 5 6.400A15 15 0 0 1 7.500 13zm5.400 0c.200 3 1.300 5.600 2.500 6.900 1.200-1.300 2.300-3.900 2.500-6.900zm7 0a15 15 0 0 1-1.600 6.400 8 8 0 0 0 5-6.4zm3.400-2a8 8 0 0 0-5-6.400A15 15 0 0 1 16.500 11zm-5.400 0C14.300 8 13.200 5.400 12 4.100 10.800 5.400 9.700 8 9.500 11zm-7 0A15 15 0 0 1 9.100 4.600a8 8 0 0 0-5 6.400z',
};

// The author's links as rounded boxes: the platform's mark in its colour, then its name.
export function AuthorLinks({ links }: { links: string | null }) {
  const items = parseAuthorLinks(links);

  if (items.length === 0) return null;

  const names = messages.authors.links;

  return (
    <ul aria-label={messages.authors.linksLabel} className={styles.list}>
      {items.map(({ network, url }) => (
        <li key={network}>
          <a className={styles.link} href={url} rel="noopener noreferrer" target="_blank">
            <span aria-hidden="true" className={`${styles.mark} ${styles[network]}`}>
              <svg viewBox="0 0 24 24">
                <path d={MARKS[network]} />
              </svg>
            </span>
            {names[network]}
          </a>
        </li>
      ))}
    </ul>
  );
}

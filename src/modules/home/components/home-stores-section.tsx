import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';

import soonStyles from './home-soon-sections.module.css';
import styles from './home-stores-section.module.css';

const MAX_CITIES = 4;

type HomeStoresProps = { stores: readonly { city: string; id: number }[] };

// «أين تجد كتبنا»: the number of points of sale, the first cities and a link to the map page. Nothing is drawn when
// the API has no points (or did not answer).
export function HomeStores({ stores }: HomeStoresProps) {
  const text = messages.home.stores;

  if (stores.length === 0) return null;

  const cities = [...new Set(stores.map((store) => store.city).filter(Boolean))].slice(
    0,
    MAX_CITIES,
  );

  return (
    <FeatureGate feature="where-to-find" label={messages.site.soon} whenSoon="hide">
      <section aria-labelledby="home-stores-heading" className={soonStyles.wrapSection}>
        <div className={styles.card}>
          <div className={styles.text}>
            <h2 className={soonStyles.sectionHeading} id="home-stores-heading">
              {text.heading}
            </h2>
            <p className={soonStyles.sectionSubtitle}>
              {text.subtitle.replace('{count}', formatNumber(stores.length))}
            </p>
            {cities.length > 0 ? (
              <ul aria-label={text.citiesLabel} className={styles.cities}>
                {cities.map((city) => (
                  <li key={city}>{city}</li>
                ))}
              </ul>
            ) : null}
          </div>
          <Link className={styles.cta} href={routes.whereToFind}>
            <Icon name="pin" size="sm" />
            <span>{text.cta}</span>
          </Link>
        </div>
      </section>
    </FeatureGate>
  );
}

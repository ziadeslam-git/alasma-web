'use client';

import { useCallback, useState } from 'react';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import type { Store } from '../api/stores-api';
import { CITY_PARAM, citiesOf, filterByCity, hasCoordinates } from '../lib/store-filter';
import styles from './stores-browser.module.css';
import { StoresMap } from './stores-map-loader';

const copy = messages.stores;

// The city is URL state (?city=), so a filtered view can be shared; an unknown city shows every point.
export function StoresBrowser({ stores }: { stores: readonly Store[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const city = params.get(CITY_PARAM);
  const cities = citiesOf(stores);
  const shown = filterByCity(stores, city);

  const changeCity = useCallback(
    (value: string) => {
      const next = new URLSearchParams(params.toString());

      if (value) next.set(CITY_PARAM, value);
      else next.delete(CITY_PARAM);

      setSelectedId(null);
      router.replace(next.size > 0 ? `${pathname}?${next.toString()}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );

  return (
    <section className={styles.wrap}>
      <div className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.heading}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <select
          aria-label={copy.cityLabel}
          className={styles.select}
          value={cities.includes(city ?? '') ? (city ?? '') : ''}
          onChange={(event) => changeCity(event.target.value)}
        >
          <option value="">{copy.allCities}</option>
          {cities.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.layout}>
        <ul aria-label={copy.listLabel} className={styles.list}>
          {shown.map((store) => (
            <li className={styles.card} data-selected={store.id === selectedId} key={store.id}>
              <span aria-hidden="true" className={styles.pinIcon}>
                <Icon name="pin" />
              </span>
              <div className={styles.info}>
                <b>{store.name}</b>
                <small>{`${store.city} · ${store.address}`}</small>
                {store.phone ? (
                  <small dir="ltr" className={styles.ltr}>
                    {store.phone}
                  </small>
                ) : null}
                {store.openingHours ? <small>{store.openingHours}</small> : null}
              </div>
              <div className={styles.actions}>
                {hasCoordinates(store) ? (
                  <button
                    className={styles.link}
                    type="button"
                    onClick={() => setSelectedId(store.id)}
                  >
                    {copy.showOnMap}
                  </button>
                ) : null}
                {store.directionsUrl ? (
                  <a
                    className={styles.link}
                    href={store.directionsUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {copy.directions}
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        <div aria-label={copy.mapLabel} className={styles.map} role="region">
          <StoresMap selectedId={selectedId} stores={shown} onSelect={setSelectedId} />
        </div>
      </div>
    </section>
  );
}

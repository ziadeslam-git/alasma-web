'use client';

import dynamic from 'next/dynamic';

import messages from '@/i18n/messages/ar.json';

import styles from './stores-browser.module.css';

// Leaflet touches `window`, so the map is a separate chunk that never renders on the server and is only fetched on this page.
export const StoresMap = dynamic(() => import('./stores-map'), {
  loading: () => <p className={styles.mapNote}>{messages.stores.mapLoading}</p>,
  ssr: false,
});

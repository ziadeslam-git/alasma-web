'use client';

import { useEffect, useMemo } from 'react';

import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';

import messages from '@/i18n/messages/ar.json';

import { hasCoordinates, type MappedStore } from '../lib/store-filter';
import type { Store } from '../api/stores-api';
import 'leaflet/dist/leaflet.css';
import styles from './stores-map.module.css';

// OpenStreetMap tiles, drawn in the browser only (Leaflet needs `window`, the loader imports this file without SSR).
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const EGYPT_CENTER: [number, number] = [26.8, 30.8];
const WIDE_ZOOM = 5;
const CLOSE_ZOOM = 15;

function pinIcon(isSelected: boolean) {
  return L.divIcon({
    className: `${styles.pin ?? ''} ${isSelected ? (styles.pinOn ?? '') : ''}`,
    html: '<span></span>',
    iconAnchor: [16, 32],
    iconSize: [32, 32],
  });
}

// Keeps every shown pin in view, and flies to the pin the visitor picked.
function Viewport({ selected, stores }: { selected: MappedStore | null; stores: MappedStore[] }) {
  const map = useMap();

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.latitude, selected.longitude], CLOSE_ZOOM);
      return;
    }

    if (stores.length === 0) return;

    map.fitBounds(L.latLngBounds(stores.map((store) => [store.latitude, store.longitude])), {
      maxZoom: CLOSE_ZOOM,
      padding: [40, 40],
    });
  }, [map, selected, stores]);

  return null;
}

export type StoresMapProps = {
  onSelect: (id: number) => void;
  selectedId: number | null;
  stores: readonly Store[];
};

export default function StoresMap({ onSelect, selectedId, stores }: StoresMapProps) {
  const mapped = useMemo(() => stores.filter(hasCoordinates), [stores]);
  const selected = mapped.find((store) => store.id === selectedId) ?? null;

  return (
    <MapContainer
      center={EGYPT_CENTER}
      className={styles.map}
      scrollWheelZoom={false}
      zoom={WIDE_ZOOM}
    >
      <TileLayer attribution={ATTRIBUTION} url={TILE_URL} />
      {mapped.map((store) => (
        <Marker
          eventHandlers={{ click: () => onSelect(store.id) }}
          icon={pinIcon(store.id === selectedId)}
          key={store.id}
          keyboard={false}
          position={[store.latitude, store.longitude]}
          title={store.name}
        />
      ))}
      <Viewport selected={selected} stores={mapped} />
      <span className={styles.srOnly}>{messages.stores.mapLabel}</span>
    </MapContainer>
  );
}

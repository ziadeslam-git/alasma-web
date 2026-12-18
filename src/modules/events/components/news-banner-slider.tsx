'use client';

import { useRef, useState } from 'react';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';
import { SafeImage } from '@/shared/ui/safe-image';

import type { NewsBanner } from '../api/banners-api';
import styles from './news-banner-slider.module.css';

const copy = messages.events.banners;

// Only a path of this site or an http(s) address becomes a link.
function safeHref(linkUrl: string | null): string | null {
  return linkUrl && /^(https?:\/\/|\/(?![/\\]))/i.test(linkUrl) ? linkUrl : null;
}

// The banner slider under the news tabs (design proposal of T056). There is no autoplay: the reader moves it with
// the arrows, the dots or a swipe. The track is a scroll-snap row, so touch, keyboard focus and reduced motion work
// without extra code.
export function NewsBannerSlider({ banners }: { banners: readonly NewsBanner[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  // The slide in view comes from the scroll position (it is negative in RTL, so the absolute value is used).
  function syncActive() {
    const root = track.current;

    if (!root || root.clientWidth === 0) return;
    setActive(Math.round(Math.abs(root.scrollLeft) / root.clientWidth));
  }

  function show(index: number) {
    const target = track.current?.children[index];
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    target?.scrollIntoView({
      behavior: isReduced ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  }

  if (banners.length === 0) return null;

  const last = banners.length - 1;

  return (
    <section aria-label={copy.label} aria-roledescription="carousel" className={styles.slider}>
      <ul className={styles.track} onScroll={syncActive} ref={track}>
        {banners.map((banner, index) => {
          const href = safeHref(banner.linkUrl);

          return (
            <li
              aria-label={`${String(index + 1)} / ${String(banners.length)}`}
              aria-roledescription="slide"
              className={styles.slide}
              data-index={index}
              key={banner.imageUrl}
            >
              <SafeImage
                alt=""
                aspectRatio="16 / 6"
                className={styles.image}
                decorative
                fill
                priority={index === 0}
                sizes="(width <= 760px) 100vw, 1200px"
                src={banner.imageUrl}
              />
              <div className={styles.overlay}>
                <h2 className={styles.headline}>{banner.alt}</h2>
                {href && banner.buttonText ? (
                  <Link className={styles.button} href={href}>
                    {banner.buttonText}
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      {banners.length > 1 ? (
        <>
          <button
            aria-label={copy.previous}
            className={`${styles.arrow} ${styles.arrowStart}`}
            disabled={active === 0}
            type="button"
            onClick={() => show(Math.max(active - 1, 0))}
          >
            <Icon name="chev-r" />
          </button>
          <button
            aria-label={copy.next}
            className={`${styles.arrow} ${styles.arrowEnd}`}
            disabled={active === last}
            type="button"
            onClick={() => show(Math.min(active + 1, last))}
          >
            <Icon name="chev-l" />
          </button>
          <div className={styles.dots}>
            {banners.map((banner, index) => (
              <button
                aria-current={index === active ? 'true' : undefined}
                aria-label={`${copy.goTo} ${String(index + 1)}`}
                className={styles.dot}
                key={banner.imageUrl}
                type="button"
                onClick={() => show(index)}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { FeatureGate } from '@/shared/ui/soon';
import { SafeImage } from '@/shared/ui/safe-image';

import type { HomeBanner } from '../types';
import styles from './home-banners.module.css';

// Only a path of this site or an http(s) address becomes a link.
function safeHref(linkUrl: string | null): string | null {
  return linkUrl && /^(https?:\/\/|\/(?![/\\]))/i.test(linkUrl) ? linkUrl : null;
}

function BannerContent({ banner }: { banner: HomeBanner }) {
  return (
    <>
      <SafeImage
        alt={banner.alt}
        aspectRatio="16 / 6"
        className={styles.image}
        fill
        sizes="(width <= 760px) 100vw, 1200px"
        src={banner.imageUrl}
      />
      {banner.buttonText ? <span className={styles.button}>{banner.buttonText}</span> : null}
    </>
  );
}

// The home banners of the admin. Nothing is rendered when there are none or the API failed.
export function HomeBanners({ banners }: { banners: readonly HomeBanner[] }) {
  if (banners.length === 0) return null;

  return (
    <FeatureGate feature="home-banners" label={messages.site.soon} whenSoon="hide">
      <section aria-label={messages.home.banners.label} className={styles.section}>
        {banners.map((banner) => {
          const href = safeHref(banner.linkUrl);

          return href ? (
            <Link className={styles.banner} href={href} key={banner.imageUrl}>
              <BannerContent banner={banner} />
            </Link>
          ) : (
            <div className={styles.banner} key={banner.imageUrl}>
              <BannerContent banner={banner} />
            </div>
          );
        })}
      </section>
    </FeatureGate>
  );
}

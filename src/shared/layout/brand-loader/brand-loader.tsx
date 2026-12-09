import Image from 'next/image';

import messages from '@/i18n/messages/ar.json';

import styles from './brand-loader.module.css';

// The Splash frame (design/Splash.dc.html), shared by the opening splash and the slow-navigation screen.
export function BrandLoader({ isLooping = false }: { isLooping?: boolean }) {
  return (
    <div className={isLooping ? `${styles.screen} ${styles.looping}` : styles.screen}>
      <span className={`${styles.orb} ${styles.orbStart}`} />
      <span className={`${styles.orb} ${styles.orbEnd}`} />
      <div className={styles.content}>
        <div className={styles.featherWrap}>
          <i className={styles.feather} />
          <span className={styles.ink} />
        </div>
        <Image
          alt=""
          className={styles.logo}
          height={56}
          priority
          src="/brand/logo-alasma-cream.svg"
          unoptimized
          width={69}
        />
        <p className={styles.quote}>{messages.site.splash.quote}</p>
        <div aria-label={messages.site.splash.loading} className={styles.bar} role="progressbar">
          <i />
        </div>
      </div>
    </div>
  );
}

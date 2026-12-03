'use client';

import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';

import type { FeatureSwitch } from '../api/permissions-api';
import { fillTemplate } from '../lib/access';
import styles from './permissions.module.css';
import { Toggle } from './toggle';

const copy = messages.admin.permissionsPage.features;
const stateLabels: Record<string, string> = copy.states;
const chipClass: Record<string, string> = {
  On: styles.chipOn ?? '',
  Partial: styles.chipPartial ?? '',
};

export type FeatureSwitchesProps = {
  features: readonly FeatureSwitch[];
  onToggle: (feature: FeatureSwitch, enabled: boolean) => void;
  pending: ReadonlySet<string>;
};

// One card per feature: its state (Off / Partial / On), how many permissions it carries, and one switch. A feature the
// developer has locked is dimmed and cannot be switched, with the reason written on the card.
export function FeatureSwitches({ features, onToggle, pending }: FeatureSwitchesProps) {
  return (
    <ul aria-label={copy.title} className={styles.features}>
      {features.map((feature) => {
        const isBlocked = feature.blockedByDeveloperFlag;
        const isOn = feature.state === 'On';

        return (
          <li
            key={feature.key}
            className={isBlocked ? `${styles.feature} ${styles.dim}` : styles.feature}
            data-state={feature.state}
          >
            <div className={styles.featureHead}>
              <h3 className={styles.featureName}>{feature.nameAr}</h3>
              <Toggle
                checked={isOn}
                disabled={isBlocked || pending.has(feature.key)}
                isPartial={feature.state === 'Partial'}
                label={fillTemplate(copy.toggleLabel, { name: feature.nameAr })}
                onChange={(next) => onToggle(feature, next)}
              />
            </div>
            <p className={styles.featureMeta}>
              {fillTemplate(copy.basicCount, { count: formatNumber(feature.basic.length) })}
              {feature.sensitive.length > 0
                ? ` · ${fillTemplate(copy.sensitiveCount, {
                    count: formatNumber(feature.sensitive.length),
                  })}`
                : ''}
            </p>
            <span className={`${styles.chip} ${chipClass[feature.state] ?? ''}`}>
              {stateLabels[feature.state] ?? feature.state}
            </span>
            {isBlocked ? <p className={styles.blockedNote}>{copy.blocked}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}

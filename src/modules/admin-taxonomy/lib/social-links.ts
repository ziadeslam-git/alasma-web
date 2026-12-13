import messages from '@/i18n/messages/ar.json';
import type { Rule } from '@/shared/ui/admin/form/validation';

// The API keeps an author's links as one string holding a JSON object. The form shows one box per network.
export const SOCIAL_NETWORKS = [
  'facebook',
  'instagram',
  'tiktok',
  'snapchat',
  'x',
  'youtube',
  'website',
] as const;

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];
export type SocialValues = Record<SocialNetwork, string>;

function parseObject(json: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(json);

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export function toSocialValues(json: string): SocialValues {
  const stored = parseObject(json);

  return Object.fromEntries(
    SOCIAL_NETWORKS.map((network) => {
      const value = stored[network];

      return [network, typeof value === 'string' ? value : ''];
    }),
  ) as SocialValues;
}

// Keys the form has no box for are kept as they are. No link at all is "no value".
export function toSocialJson(previous: string, values: SocialValues): string | null {
  const links = parseObject(previous);

  for (const network of SOCIAL_NETWORKS) {
    const value = values[network].trim();

    if (value) links[network] = value;
    else delete links[network];
  }

  return Object.keys(links).length ? JSON.stringify(links) : null;
}

export function webLink(): Rule<string> {
  return (value) => {
    const text = value.trim();

    return text === '' || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(text)
      ? null
      : messages.admin.taxonomy.authors.linkInvalid;
  };
}

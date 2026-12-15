import { describe, expect, it } from 'vitest';

import { toSocialJson, toSocialValues, webLink } from './social-links';

describe('author social links', () => {
  it('writes one JSON object, keeps unknown keys and drops emptied ones', () => {
    const previous = JSON.stringify({ facebook: 'https://fb.com/a', other: 'keep' });
    const values = {
      ...toSocialValues(previous),
      facebook: '',
      tiktok: ' https://tiktok.com/@a ',
    };

    expect(JSON.parse(toSocialJson(previous, values) ?? '')).toEqual({
      other: 'keep',
      tiktok: 'https://tiktok.com/@a',
    });
  });

  it('sends nothing when there is no link, and ignores a stored value that is not an object', () => {
    expect(toSocialJson('', toSocialValues('[1]'))).toBeNull();
  });

  it('has a box for WhatsApp and none for X or the personal website, and keeps their stored values', () => {
    const previous = JSON.stringify({ website: 'https://a.test', x: 'https://x.com/a' });
    const values = { ...toSocialValues(previous), whatsapp: 'https://wa.me/201000000000' };

    expect(Object.keys(values)).toEqual([
      'facebook',
      'instagram',
      'tiktok',
      'snapchat',
      'whatsapp',
      'youtube',
    ]);
    expect(JSON.parse(toSocialJson(previous, values) ?? '')).toEqual({
      website: 'https://a.test',
      whatsapp: 'https://wa.me/201000000000',
      x: 'https://x.com/a',
    });
  });

  it('accepts only web addresses', () => {
    expect(webLink()('https://www.facebook.com/x/?locale=ar_AR')).toBeNull();
    expect(webLink()('facebook')).not.toBeNull();
  });
});

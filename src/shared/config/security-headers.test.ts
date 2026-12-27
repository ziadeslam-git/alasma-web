import { afterEach, describe, expect, it, vi } from 'vitest';

import { MAP_TILE_URL } from './map';
import { CLOUDINARY_CLOUD_NAME } from './cloudinary';
import { buildCspReportOnlyHeader, buildSecurityHeaders } from './security-headers';

describe('securityHeaders', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('allows development image hosts only in development CSP', () => {
    vi.stubEnv('NODE_ENV', 'development');
    const development = buildCspReportOnlyHeader({ isProduction: false });
    expect(development).toContain('https://picsum.photos');
    expect(development).toContain('https://fastly.picsum.photos');
    expect(buildCspReportOnlyHeader({ isProduction: true })).not.toContain('picsum');
    vi.stubEnv('NODE_ENV', 'production');
    expect(buildCspReportOnlyHeader()).not.toContain('picsum');
    expect(buildCspReportOnlyHeader({ isProduction: false })).not.toContain('picsum');
  });
  it('exports the expected Cloudinary cloud name', () => {
    expect(CLOUDINARY_CLOUD_NAME).toBe('grethdhn');
  });

  it('includes every baseline security header in development and omits HSTS', () => {
    const headers = buildSecurityHeaders({ isProduction: false });
    const byKey = Object.fromEntries(headers.map((header) => [header.key, header.value]));

    expect(byKey['X-Content-Type-Options']).toBe('nosniff');
    expect(byKey['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(byKey['X-Frame-Options']).toBe('DENY');
    expect(byKey['Permissions-Policy']).toBe(
      'camera=(), microphone=(), geolocation=(), payment=()',
    );
    expect(byKey['Cross-Origin-Opener-Policy']).toBe('same-origin');
    expect(byKey['Strict-Transport-Security']).toBeUndefined();
    expect(byKey['Content-Security-Policy-Report-Only']).toContain("'unsafe-eval'");
  });

  it('includes HSTS in production and never includes unsafe-eval in CSP', () => {
    const headers = buildSecurityHeaders({ isProduction: true });
    const byKey = Object.fromEntries(headers.map((header) => [header.key, header.value]));

    expect(byKey['Strict-Transport-Security']).toBe('max-age=63072000; includeSubDomains');
    expect(byKey['Content-Security-Policy-Report-Only']).not.toContain("'unsafe-eval'");
  });

  it('includes every required directive in Content-Security-Policy-Report-Only', () => {
    const csp = buildCspReportOnlyHeader({ isProduction: true });
    const directives = csp.split('; ');

    expect(directives).toEqual([
      "default-src 'self'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "form-action 'self'",
      "img-src 'self' data: blob: https://res.cloudinary.com https://tile.openstreetmap.org",
      "font-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline'",
      "connect-src 'self'",
    ]);
  });

  it('allows every host the app loads images from (stores map tiles included)', () => {
    const csp = buildCspReportOnlyHeader({ isProduction: true });
    const imgSrc = csp.split('; ').find((directive) => directive.startsWith('img-src')) ?? '';

    expect(imgSrc).toContain(new URL(MAP_TILE_URL.replace('{z}/{x}/{y}', '0/0/0')).origin);
    expect(imgSrc).toContain('https://res.cloudinary.com');
  });
});

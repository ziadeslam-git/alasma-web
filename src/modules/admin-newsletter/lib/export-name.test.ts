import { describe, expect, it } from 'vitest';

import { fallbackExportName } from './export-name';

describe('fallbackExportName', () => {
  it('names the file by the Cairo day', () => {
    expect(fallbackExportName(new Date('2026-12-05T10:00:00Z'))).toBe('subscribers-2026-12-05.csv');
    expect(fallbackExportName(new Date('2026-12-05T22:30:00Z'))).toBe('subscribers-2026-12-06.csv');
  });
});

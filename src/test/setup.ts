import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, expect } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';

import { server } from '@/mocks/server';

import './dialog-polyfill';
import './dom-stubs';

expect.extend(axeMatchers);

// The full run starts many jsdom workers at once: a heavy test file then takes 12 to 16 seconds instead of under one
// (the same file alone runs in 0.6 s), so the first render of a page can take longer than the 1 s default wait of
// findBy* and waitFor. A passing test still returns the moment its element is there; the limit only matters when the
// run is slow. Assertions are unchanged.
configure({ asyncUtilTimeout: 5000 });

// A request without a handler fails the test, so a test can never reach the real network by accident.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import {
  checkValue,
  isEdited,
  MAX_SETTINGS_PER_CALL,
  SETTING_KEYS,
  splitIntoBatches,
} from '../lib/setting-rules';
import { SettingsPage } from './settings-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/settings',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

const copy = messages.admin.settings;
const labels: Record<string, string> = copy.labels;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };
const MANY_KEYS = 10;

type Body = { settings: { key: string; rowVersion: string; value: string }[] };

function item(key: string, value: string, valueType: string, rowVersion = `rv-${key}-1`) {
  return {
    description: `d ${key}`,
    key,
    rowVersion,
    updatedAt: '2026-12-01T10:00:00Z',
    value,
    valueType,
  };
}

function groups(over: Record<string, string> = {}, version = 1) {
  const value = (key: string, fallback: string) => over[key] ?? fallback;
  const row = (key: string, fallback: string, type: string) =>
    item(key, value(key, fallback), type, `rv-${key}-${version}`);

  return [
    { group: 'Shipping', items: [row('Shipping.FreeThreshold', '0', 'Decimal')] },
    {
      group: 'Order',
      items: [
        row('Order.CustomerCancelWindowHours', '24', 'Int'),
        row('Order.LastCancelableStatus', 'Confirmed', 'String'),
        row('Order.PendingExpiryHours', '48', 'Int'),
      ],
    },
    { group: 'Coupon', items: [row('Coupon.MaxUsesPerUserDefault', '2', 'Int')] },
    { group: 'Reservation', items: [row('Reservation.DurationDays', '3', 'Int')] },
    {
      group: 'Payment',
      items: [
        row(
          'Payment.TransferNumbers',
          JSON.stringify({ instaPay: '', vodafoneCash: '0100 000 0000' }),
          'Json',
        ),
      ],
    },
    {
      group: 'Store',
      items: [
        row(
          'Store.ContactInfo',
          JSON.stringify({ facebook: '', instagram: '', phone: '', whatsapp: '' }),
          'Json',
        ),
      ],
    },
  ];
}

function serve(list: unknown[] = groups()) {
  server.use(
    http.get(`${BASE}/admin/settings`, () => HttpResponse.json(list)),
    http.get(`${BASE}/payment-methods`, () =>
      HttpResponse.json([
        {
          details: { expiresInHours: 48, instructions: null, transferNumbers: [] },
          method: 'ManualTransfer',
        },
        { details: null, method: 'CashOnDelivery' },
      ]),
    ),
  );
}

// The first read is the page load; every later read is somebody else's newer copy (another rowVersion and value).
function serveStaleAfterFirstRead() {
  let reads = 0;

  server.use(
    http.get(`${BASE}/admin/settings`, () => {
      reads += 1;

      return HttpResponse.json(
        reads === 1 ? groups() : groups({ 'Shipping.FreeThreshold': '900' }, 5),
      );
    }),
  );
}

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: 'x', type: 'about:blank' },
    { headers: PROBLEM, status },
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <SettingsPage />
    </ToastProvider>,
  );
}

const field = (key: string) => screen.getByLabelText(labels[key] as string);
const saveButton = () => screen.getByRole('button', { name: messages.admin.saveBar.save });
const openTab = (group: string) =>
  userEvent.click(
    screen.getByRole('tab', { name: copy.groups[group as keyof typeof copy.groups] }),
  );

async function typeInto(input: HTMLElement, text: string) {
  await userEvent.clear(input);
  await userEvent.type(input, text);
}

beforeEach(() => {
  mocks.permissions = ['Settings.Manage'];
});

describe('setting rules', () => {
  it('checks the integer ranges of the API and writes numbers without leading zeros or Arabic digits', () => {
    const key = SETTING_KEYS.pendingExpiryHours;

    expect(checkValue(key, '048')).toEqual({ issues: [], value: '48' });
    expect(checkValue(key, '٧٢')).toEqual({ issues: [], value: '72' });
    expect(checkValue(key, '720').issues).toEqual([]);
    expect(checkValue(key, '721').issues).toHaveLength(1);
    expect(checkValue(key, '0').issues).toHaveLength(1);
    expect(checkValue(key, '-1').issues).toHaveLength(1);
    expect(checkValue(key, '1.5').issues).toHaveLength(1);
    expect(checkValue(key, '').issues).toHaveLength(1);
    expect(checkValue(SETTING_KEYS.customerCancelWindowHours, '168').issues).toEqual([]);
    expect(checkValue(SETTING_KEYS.customerCancelWindowHours, '169').issues).toHaveLength(1);
    expect(checkValue(SETTING_KEYS.reservationDays, '31').issues).toHaveLength(1);
    expect(checkValue(SETTING_KEYS.couponMaxUsesPerUser, '101').issues).toHaveLength(1);
  });

  it('knows the reminder hours (0..168) and the owner-emails switch of the API', () => {
    expect(checkValue(SETTING_KEYS.reminderHours, '0')).toEqual({ issues: [], value: '0' });
    expect(checkValue(SETTING_KEYS.reminderHours, '168').issues).toEqual([]);
    expect(checkValue(SETTING_KEYS.reminderHours, '169').issues).toHaveLength(1);
    expect(checkValue(SETTING_KEYS.reminderHours, '-1').issues).toHaveLength(1);
    expect(checkValue(SETTING_KEYS.ownerOrderEmails, 'false').issues).toEqual([]);
  });

  it('accepts a threshold of 0 or more with at most two decimals', () => {
    const key = SETTING_KEYS.freeShippingThreshold;

    expect(checkValue(key, '0')).toEqual({ issues: [], value: '0' });
    expect(checkValue(key, '250.50')).toEqual({ issues: [], value: '250.5' });
    expect(checkValue(key, '٢٥٠٫٥')).toEqual({ issues: [], value: '250.5' });
    expect(checkValue(key, '-1').issues).toHaveLength(1);
    expect(checkValue(key, '1.234').issues).toHaveLength(1);
    expect(checkValue(key, '1,5').issues).toHaveLength(1);
  });

  it('allows only the three cancelable statuses', () => {
    const key = SETTING_KEYS.lastCancelableStatus;

    expect(checkValue(key, 'PaymentReview').issues).toEqual([]);
    expect(checkValue(key, 'Shipped').issues).toHaveLength(1);
  });

  it('limits the transfer numbers to digits, spaces, + and -, 30 characters, and contact boxes to 300', () => {
    const transfer = SETTING_KEYS.transferNumbers;
    const ok = JSON.stringify({ instaPay: '', vodafoneCash: '+20 100-000 0000' });
    const letters = JSON.stringify({ instaPay: 'abc', vodafoneCash: '' });
    const long = JSON.stringify({ instaPay: '1'.repeat(31), vodafoneCash: '' });
    const contact = (text: string) =>
      JSON.stringify({ facebook: '', instagram: '', phone: '', whatsapp: text });

    expect(checkValue(transfer, ok).issues).toEqual([]);
    expect(checkValue(transfer, letters).issues).toEqual([
      { code: 'transferChars', field: 'instaPay' },
    ]);
    expect(checkValue(transfer, long).issues[0]?.code).toBe('maxLength');
    expect(checkValue(SETTING_KEYS.contactInfo, contact('x'.repeat(300))).issues).toEqual([]);
    expect(checkValue(SETTING_KEYS.contactInfo, contact('x'.repeat(301))).issues[0]?.code).toBe(
      'maxLength',
    );
  });

  it('does not count a re-typed equal value as an edit', () => {
    expect(isEdited(SETTING_KEYS.pendingExpiryHours, '048', '48')).toBe(false);
    expect(isEdited(SETTING_KEYS.pendingExpiryHours, '49', '48')).toBe(true);
    expect(isEdited(SETTING_KEYS.pendingExpiryHours, 'abc', '48')).toBe(true);
  });

  it('splits a long list into calls of at most 8, keeping the order', () => {
    const items = Array.from({ length: 20 }, (_, index) => index);
    const batches = splitIntoBatches(items, MAX_SETTINGS_PER_CALL);

    expect(batches.map((batch) => batch.length)).toEqual([8, 8, 4]);
    expect(batches.flat()).toEqual(items);
    expect(splitIntoBatches([], MAX_SETTINGS_PER_CALL)).toEqual([]);
  });
});

describe('SettingsPage', () => {
  it('shows a tab for every group and the fields of the first one', async () => {
    serve();
    renderPage();

    expect(await screen.findByRole('tab', { name: copy.groups.Shipping })).toBeInTheDocument();

    for (const name of Object.values(copy.groups)) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument();
    }

    expect(field(SETTING_KEYS.freeShippingThreshold)).toHaveValue('0');
    expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull();

    await openTab('Order');

    expect(field(SETTING_KEYS.pendingExpiryHours)).toHaveValue('48');
    expect(field(SETTING_KEYS.customerCancelWindowHours)).toHaveValue('24');
    expect(field(SETTING_KEYS.lastCancelableStatus)).toHaveValue('Confirmed');
  });

  it('saves the edits of several tabs in ONE call with the rowVersion of each key, then uses the new ones', async () => {
    serve();

    const bodies: Body[] = [];

    server.use(
      http.put(`${BASE}/admin/settings`, async ({ request }) => {
        bodies.push((await request.json()) as Body);

        return HttpResponse.json(
          groups({ 'Order.PendingExpiryHours': '72', 'Shipping.FreeThreshold': '250.5' }, 2),
        );
      }),
    );
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Shipping });

    await typeInto(field(SETTING_KEYS.freeShippingThreshold), '250.50');
    await openTab('Order');
    await typeInto(field(SETTING_KEYS.pendingExpiryHours), '72');
    await userEvent.selectOptions(field(SETTING_KEYS.lastCancelableStatus), 'PaymentReview');

    expect(screen.getByText(copy.pending.replace('{count}', '3'))).toBeInTheDocument();
    await userEvent.click(saveButton());

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]?.settings).toEqual([
      { key: 'Shipping.FreeThreshold', rowVersion: 'rv-Shipping.FreeThreshold-1', value: '250.5' },
      { key: 'Order.PendingExpiryHours', rowVersion: 'rv-Order.PendingExpiryHours-1', value: '72' },
      {
        key: 'Order.LastCancelableStatus',
        rowVersion: 'rv-Order.LastCancelableStatus-1',
        value: 'PaymentReview',
      },
    ]);
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull(),
    );
    expect(field(SETTING_KEYS.pendingExpiryHours)).toHaveValue('72');

    // The next save of the same key uses the rowVersion the first save returned.
    await typeInto(field(SETTING_KEYS.pendingExpiryHours), '80');
    await userEvent.click(saveButton());
    await waitFor(() => expect(bodies).toHaveLength(2));
    expect(bodies[1]?.settings).toEqual([
      { key: 'Order.PendingExpiryHours', rowVersion: 'rv-Order.PendingExpiryHours-2', value: '80' },
    ]);
  });

  it('keeps every edit and shows the message when the API answers 400 settings_invalid', async () => {
    serve();
    server.use(http.put(`${BASE}/admin/settings`, () => problem(400, 'settings_invalid')));
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Shipping });

    await typeInto(field(SETTING_KEYS.freeShippingThreshold), '300');
    await userEvent.click(saveButton());

    expect(await screen.findByText(new RegExp(copy.saveFailed))).toBeInTheDocument();
    expect(field(SETTING_KEYS.freeShippingThreshold)).toHaveValue('300');
    expect(saveButton()).toBeEnabled();
  });

  it('says why when both payment methods would be closed (422 payment_method_required)', async () => {
    serve();
    server.use(http.put(`${BASE}/admin/settings`, () => problem(422, 'payment_method_required')));
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Shipping });

    await typeInto(field(SETTING_KEYS.freeShippingThreshold), '300');
    await userEvent.click(saveButton());

    expect(
      await screen.findByText(new RegExp(messages.apiErrors.adminCodes.payment_method_required)),
    ).toBeInTheDocument();
  });

  it('refuses a value outside the limits before sending anything', async () => {
    serve();

    let calls = 0;

    server.use(
      http.put(`${BASE}/admin/settings`, () => {
        calls += 1;

        return HttpResponse.json(groups());
      }),
    );
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Shipping });
    await openTab('Order');

    await typeInto(field(SETTING_KEYS.customerCancelWindowHours), '169');

    expect(
      screen.getByText(copy.issues.integer.replace('{min}', '1').replace('{max}', '168')),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.hasErrors)).toBeInTheDocument();
    await userEvent.click(saveButton());
    expect(calls).toBe(0);

    await typeInto(field(SETTING_KEYS.customerCancelWindowHours), '168');
    expect(screen.queryByText(copy.hasErrors)).toBeNull();
  });

  it('opens the conflict dialog on a 409, and "load the server copy" drops the edits', async () => {
    serve();
    serveStaleAfterFirstRead();
    server.use(http.put(`${BASE}/admin/settings`, () => problem(409, 'settings_conflict')));
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Shipping });

    await typeInto(field(SETTING_KEYS.freeShippingThreshold), '300');
    await userEvent.click(saveButton());

    const dialog = await screen.findByRole('alertdialog');

    expect(
      within(dialog).getByText(labels[SETTING_KEYS.freeShippingThreshold] as string),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('300')).toBeInTheDocument();
    expect(within(dialog).getByText('900')).toBeInTheDocument();

    await userEvent.click(
      within(dialog).getByRole('button', { name: messages.admin.conflict.loadServer }),
    );

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(field(SETTING_KEYS.freeShippingThreshold)).toHaveValue('900');
    expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull();
  });

  it('"keep mine" saves the edit again with the rowVersion the server holds now', async () => {
    serve();

    const bodies: Body[] = [];

    serveStaleAfterFirstRead();
    server.use(
      http.put(`${BASE}/admin/settings`, async ({ request }) => {
        const body = (await request.json()) as Body;

        bodies.push(body);

        return bodies.length === 1
          ? problem(409, 'settings_conflict')
          : HttpResponse.json(groups({ 'Shipping.FreeThreshold': '300' }, 6));
      }),
    );
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Shipping });

    await typeInto(field(SETTING_KEYS.freeShippingThreshold), '300');
    await userEvent.click(saveButton());

    const dialog = await screen.findByRole('alertdialog');

    await userEvent.click(
      within(dialog).getByRole('button', { name: messages.admin.conflict.keepMine }),
    );

    await waitFor(() => expect(bodies).toHaveLength(2));
    expect(bodies[0]?.settings[0]?.rowVersion).toBe('rv-Shipping.FreeThreshold-1');
    expect(bodies[1]?.settings).toEqual([
      { key: 'Shipping.FreeThreshold', rowVersion: 'rv-Shipping.FreeThreshold-5', value: '300' },
    ]);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(field(SETTING_KEYS.freeShippingThreshold)).toHaveValue('300');
  });

  it('sends more than 8 edits in several calls and says honestly what was saved when a later call fails', async () => {
    const keys = Array.from({ length: MANY_KEYS }, (_, index) => `Custom.Key${index + 1}`);
    const list = [{ group: 'Custom', items: keys.map((key) => item(key, 'a', 'String')) }];
    const bodies: Body[] = [];

    serve(list);
    server.use(
      http.put(`${BASE}/admin/settings`, async ({ request }) => {
        const body = (await request.json()) as Body;

        bodies.push(body);

        if (bodies.length === 2) return problem(400, 'settings_invalid');

        return HttpResponse.json([
          {
            group: 'Custom',
            items: keys.map((key) =>
              item(
                key,
                body.settings.some((entry) => entry.key === key) ? 'b' : 'a',
                'String',
                `rv-${key}-2`,
              ),
            ),
          },
        ]);
      }),
    );
    renderPage();

    const tab = await screen.findByRole('tab', { name: 'Custom' });

    expect(tab).toBeInTheDocument();

    for (const key of keys) {
      await typeInto(screen.getByLabelText(`d ${key}`), 'b');
    }

    await userEvent.click(saveButton());

    await waitFor(() => expect(bodies).toHaveLength(2));
    expect(bodies.map((body) => body.settings.length)).toEqual([8, 2]);
    expect(bodies[0]?.settings.map((entry) => entry.key)).toEqual(keys.slice(0, 8));
    expect(bodies[1]?.settings.map((entry) => entry.key)).toEqual(keys.slice(8));

    const alert = await screen.findByText(new RegExp('^' + copy.partial.split('{saved}')[0]));

    expect(alert.textContent).toContain('8');
    expect(alert.textContent).toContain('10');
    expect(screen.getByText(copy.pending.replace('{count}', '2'))).toBeInTheDocument();
  });

  it('previews the transfer numbers as typed, with the methods open to customers now', async () => {
    serve();
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Payment });
    await openTab('Payment');

    const preview = screen.getByRole('complementary', { name: copy.preview.title });

    expect(within(preview).getByText('0100 000 0000')).toBeInTheDocument();
    expect(within(preview).getByText(copy.preview.hidden)).toBeInTheDocument();

    await typeInto(screen.getByLabelText(copy.subFields.instaPay), '0111 222 3333');

    expect(within(preview).getByText('0111 222 3333')).toBeInTheDocument();
    expect(
      await within(preview).findByText(copy.preview.methods.ManualTransfer),
    ).toBeInTheDocument();
    expect(
      within(preview).getByText(copy.preview.expires.replace('{hours}', '48')),
    ).toBeInTheDocument();
    expect(within(preview).getByText(copy.preview.methods.CashOnDelivery)).toBeInTheDocument();
  });

  it('rejects letters in a transfer number and a too long contact box', async () => {
    serve();
    renderPage();
    await screen.findByRole('tab', { name: copy.groups.Payment });
    await openTab('Payment');

    await typeInto(screen.getByLabelText(copy.subFields.instaPay), 'abc');

    expect(screen.getByText(copy.issues.transferChars)).toBeInTheDocument();

    await openTab('Store');
    await userEvent.click(screen.getByLabelText(copy.subFields.whatsapp));
    await userEvent.paste('x'.repeat(301));

    expect(screen.getByText(copy.issues.maxLength.replace('{max}', '300'))).toBeInTheDocument();
  });

  it('shows the 403 screen without Settings.Manage and asks for nothing', async () => {
    mocks.permissions = ['Orders.View'];

    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/settings`, () => {
        calls += 1;

        return HttpResponse.json(groups());
      }),
    );
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(calls).toBe(0);
  });

  it('shows an error with a retry, then the settings', async () => {
    let attempts = 0;

    server.use(
      http.get(`${BASE}/admin/settings`, () => {
        attempts += 1;

        return attempts === 1
          ? HttpResponse.json(
              { status: 500, title: 'x', type: 'about:blank' },
              { headers: PROBLEM, status: 500 },
            )
          : HttpResponse.json(groups());
      }),
      http.get(`${BASE}/payment-methods`, () => HttpResponse.json([])),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: messages.admin.table.retry }));

    expect(await screen.findByRole('tab', { name: copy.groups.Shipping })).toBeInTheDocument();
  });

  it('shows the empty state when the API returns no settings', async () => {
    serve([]);
    renderPage();

    expect((await screen.findAllByText(copy.empty)).length).toBeGreaterThan(0);
    expect(screen.queryByRole('tab')).toBeNull();
  });
});

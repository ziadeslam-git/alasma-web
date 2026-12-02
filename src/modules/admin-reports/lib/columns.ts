import type { ReportKey } from './reports';

export type CellKind = 'bool' | 'money' | 'number' | 'status' | 'text';

export type Column = {
  key: string;
  kind: CellKind;
  // The field of `totals` that belongs under this column (the API's own number, never a sum made here).
  totalKey?: string;
  totalKind?: CellKind;
};

// Which fields of a row are shown, in order, and which total sits under which column. The names are the backend's
// (camelCase); the Arabic header of each is admin.reportsPage.columns.<report>.<key>.
export const COLUMNS: Record<ReportKey, readonly Column[]> = {
  coupons: [
    { key: 'code', kind: 'text' },
    { key: 'usages', kind: 'number', totalKey: 'usages' },
    { key: 'totalDiscount', kind: 'money', totalKey: 'totalDiscount' },
    { key: 'ordersTotal', kind: 'money', totalKey: 'ordersTotal' },
  ],
  inventory: [
    { key: 'title', kind: 'text', totalKey: 'books', totalKind: 'number' },
    { key: 'stock', kind: 'number', totalKey: 'stock' },
    { key: 'reserved', kind: 'number', totalKey: 'reserved' },
    { key: 'available', kind: 'number', totalKey: 'available' },
    { key: 'threshold', kind: 'number' },
    { key: 'isLow', kind: 'bool', totalKey: 'lowBooks', totalKind: 'number' },
    { key: 'movementIn30Days', kind: 'number', totalKey: 'movementIn30Days' },
    { key: 'movementOut30Days', kind: 'number', totalKey: 'movementOut30Days' },
  ],
  orders: [
    { key: 'key', kind: 'text' },
    { key: 'orders', kind: 'number', totalKey: 'orders' },
    { key: 'totalAmount', kind: 'money', totalKey: 'totalAmount' },
  ],
  'package-requests': [
    { key: 'reference', kind: 'text', totalKey: 'total', totalKind: 'number' },
    { key: 'createdAtCairo', kind: 'text' },
    { key: 'status', kind: 'status' },
    { key: 'customerName', kind: 'text' },
    { key: 'packageName', kind: 'text' },
  ],
  sales: [
    { key: 'label', kind: 'text' },
    { key: 'orders', kind: 'number', totalKey: 'orders' },
    { key: 'units', kind: 'number', totalKey: 'units' },
    { key: 'gross', kind: 'money', totalKey: 'gross' },
    { key: 'discounts', kind: 'money', totalKey: 'discounts' },
    { key: 'net', kind: 'money', totalKey: 'net' },
  ],
};

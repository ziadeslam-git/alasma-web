import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

type Schemas = components['schemas'];

export type PackageSection = Schemas['PackageSectionAdminDto'];
export type PackageListItem = Schemas['PackageListItemDto'];
export type PackageDetails = Schemas['PackageAdminDto'];
export type PackageItem = Schemas['PackageItemAdminDto'];
export type PackageItemType = Schemas['PackageItemType'];
export type ManuscriptType = Schemas['ManuscriptTypeAdminDto'];
export type SavePackageBody = Schemas['SavePackageRequest'];
export type SaveSectionBody = Schemas['SavePackageSectionRequest'];
export type SaveTypeBody = Schemas['SaveManuscriptTypeRequest'];
export type SaveItemBody = Schemas['SavePackageItemRequest'];

// The contract enum, in the order the public page shows the groups.
export const ITEM_TYPES = [
  'Feature',
  'Condition',
  'Step',
] as const satisfies readonly PackageItemType[];
// GET /admin/packages pages at 100 at most; two sections of 3-4 packages fit in one page.
const PACKAGES_PAGE_SIZE = 100;

function need<T>(data: T | undefined, what: string): T {
  if (data === undefined) throw new Error(`Missing ${what}`);

  return data;
}

const client = getAdminApiClient;
const noStore = { cache: 'no-store' } as const;

export async function listSections(): Promise<PackageSection[]> {
  const result = await client().GET('/api/v1/admin/package-sections', noStore);

  return need(result.data, 'sections');
}

export async function saveSection(id: number | null, body: SaveSectionBody): Promise<void> {
  if (id === null) await client().POST('/api/v1/admin/package-sections', { body });
  else
    await client().PUT('/api/v1/admin/package-sections/{id}', { body, params: { path: { id } } });
}

export async function deleteSection(id: number): Promise<void> {
  await client().DELETE('/api/v1/admin/package-sections/{id}', { params: { path: { id } } });
}

export async function listPackages(sectionId?: number): Promise<PackageListItem[]> {
  const result = await client().GET('/api/v1/admin/packages', {
    ...noStore,
    params: { query: { page: 1, pageSize: PACKAGES_PAGE_SIZE, sectionId } },
  });

  return need(result.data, 'packages').items;
}

export async function getPackage(id: number): Promise<PackageDetails> {
  const result = await client().GET('/api/v1/admin/packages/{id}', {
    ...noStore,
    params: { path: { id } },
  });

  return need(result.data, 'package');
}

export async function createPackage(body: SavePackageBody): Promise<PackageDetails> {
  const result = await client().POST('/api/v1/admin/packages', { body });

  return need(result.data, 'package');
}

export async function updatePackage(id: number, body: SavePackageBody): Promise<PackageDetails> {
  const result = await client().PUT('/api/v1/admin/packages/{id}', {
    body,
    params: { path: { id } },
  });

  return need(result.data, 'package');
}

export async function setPackageStatus(id: number, isActive: boolean): Promise<void> {
  await client().PATCH('/api/v1/admin/packages/{id}/status', {
    body: { isActive },
    params: { path: { id } },
  });
}

export async function deletePackage(id: number): Promise<void> {
  await client().DELETE('/api/v1/admin/packages/{id}', { params: { path: { id } } });
}

// 201: a hidden copy with the same items, last in the same section.
export async function duplicatePackage(id: number): Promise<PackageDetails> {
  const result = await client().POST('/api/v1/admin/packages/{id}/duplicate', {
    params: { path: { id } },
  });

  return need(result.data, 'package copy');
}

// EVERY non-deleted package of the section, once, in the wanted order.
export async function reorderPackages(sectionId: number, packageIds: number[]): Promise<void> {
  await client().PUT('/api/v1/admin/packages/reorder', { body: { packageIds, sectionId } });
}

export async function addItem(packageId: number, body: SaveItemBody): Promise<void> {
  await client().POST('/api/v1/admin/packages/{id}/items', {
    body,
    params: { path: { id: packageId } },
  });
}

export async function updateItem(
  packageId: number,
  itemId: number,
  body: SaveItemBody,
): Promise<void> {
  await client().PUT('/api/v1/admin/packages/{id}/items/{itemId}', {
    body,
    params: { path: { id: packageId, itemId } },
  });
}

export async function deleteItem(packageId: number, itemId: number): Promise<void> {
  await client().DELETE('/api/v1/admin/packages/{id}/items/{itemId}', {
    params: { path: { id: packageId, itemId } },
  });
}

// EVERY item of that type, once, in the wanted order.
export async function reorderItems(
  packageId: number,
  type: PackageItemType,
  itemIds: number[],
): Promise<void> {
  await client().PUT('/api/v1/admin/packages/{id}/items/reorder', {
    body: { itemIds, type },
    params: { path: { id: packageId } },
  });
}

export async function listTypes(): Promise<ManuscriptType[]> {
  const result = await client().GET('/api/v1/admin/manuscript-types', noStore);

  return need(result.data, 'manuscript types');
}

export async function saveType(id: number | null, body: SaveTypeBody): Promise<void> {
  if (id === null) await client().POST('/api/v1/admin/manuscript-types', { body });
  else
    await client().PUT('/api/v1/admin/manuscript-types/{id}', { body, params: { path: { id } } });
}

export async function deleteType(id: number): Promise<void> {
  await client().DELETE('/api/v1/admin/manuscript-types/{id}', { params: { path: { id } } });
}

export async function reorderTypes(typeIds: number[]): Promise<void> {
  await client().PUT('/api/v1/admin/manuscript-types/reorder', { body: { typeIds } });
}

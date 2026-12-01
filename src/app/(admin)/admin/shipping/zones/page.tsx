import { ShippingZonesPage } from '@/modules/admin-shipping';

// The shipping zones screen loads its list on the client and reads nothing from the URL, so it needs no Suspense.
export default function AdminShippingZonesRoute() {
  return <ShippingZonesPage />;
}

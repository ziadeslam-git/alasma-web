import { SettingsPage } from '@/modules/admin-settings';

// The settings screen loads its groups on the client and reads nothing from the URL, so it needs no Suspense.
export default function AdminSettingsRoute() {
  return <SettingsPage />;
}

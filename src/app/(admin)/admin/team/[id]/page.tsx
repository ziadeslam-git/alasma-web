import { AdminUserPermissionsPage } from '@/modules/admin-permissions';

type AdminTeamMemberRouteProps = { params: Promise<{ id: string }> };

// /admin/team/{id}: one admin's permissions. The page is client-rendered inside the admin frame, like the list.
export default async function AdminTeamMemberRoute({ params }: AdminTeamMemberRouteProps) {
  const { id } = await params;

  return <AdminUserPermissionsPage id={id} />;
}

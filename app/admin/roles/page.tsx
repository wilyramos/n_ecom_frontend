// File: frontend/app/admin/roles/page.tsx

import {
  getCatalogoPermisos,
  getMisPermisos,
  getRolesPersonalizados,
} from '@/src/modules/roles/services/roles.service';
import AdminRolesClient from '@/src/modules/roles/components/AdminRolesClient';
import SinPermiso from '@/src/modules/roles/components/SinPermiso';

export const metadata = { title: 'Roles y permisos - Panel de Administración' };

export default async function RolesPage() {
  const misPermisos = await getMisPermisos();
  if (!misPermisos.includes('roles.gestionar')) return <SinPermiso seccion="roles y permisos" />;

  const [catalogo, roles] = await Promise.all([getCatalogoPermisos(), getRolesPersonalizados()]);
  if (!catalogo) return <SinPermiso seccion="roles y permisos" />;

  return <AdminRolesClient catalogo={catalogo} roles={roles} misPermisos={misPermisos} />;
}

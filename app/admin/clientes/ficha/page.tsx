// File: frontend/app/admin/clientes/ficha/page.tsx

import { notFound } from 'next/navigation';
import { verifySession } from '@/src/auth/dal';
import { getClienteDetalle } from '@/src/modules/clientes/services/clientes.service';
import ClienteFicha from '@/src/modules/clientes/components/ClienteFicha';
import { getMisPermisos } from '@/src/modules/roles/services/roles.service';
import SinPermiso from '@/src/modules/roles/components/SinPermiso';

export const metadata = { title: 'Ficha de cliente - Panel de Administración' };

interface PageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function FichaClientePage({ searchParams }: PageProps) {
  const session = await verifySession();
  if (!(await getMisPermisos()).includes('clientes.ver')) return <SinPermiso seccion="clientes" />;
  const { email } = await searchParams;
  if (!email) notFound();

  const cliente = await getClienteDetalle(email, session.token);
  if (!cliente) notFound();

  // Editar o dar de baja clientes: administradores (misma regla que el backend)
  return <ClienteFicha cliente={cliente} puedeEditar={session.user.rol === 'administrador'} />;
}

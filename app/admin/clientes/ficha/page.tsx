// File: frontend/app/admin/clientes/ficha/page.tsx

import { notFound } from 'next/navigation';
import { verifySession } from '@/src/auth/dal';
import { getClienteDetalle } from '@/src/modules/clientes/services/clientes.service';
import ClienteFicha from '@/src/modules/clientes/components/ClienteFicha';

export const metadata = { title: 'Ficha de cliente - Panel de Administración' };

interface PageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function FichaClientePage({ searchParams }: PageProps) {
  const session = await verifySession();
  const { email } = await searchParams;
  if (!email) notFound();

  const cliente = await getClienteDetalle(email, session.token);
  if (!cliente) notFound();

  return <ClienteFicha cliente={cliente} />;
}

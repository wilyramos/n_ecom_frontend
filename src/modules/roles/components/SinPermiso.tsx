// File: frontend/src/modules/roles/components/SinPermiso.tsx

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';

/** Se muestra cuando el usuario entra por URL a una sección para la que no tiene permiso */
export default function SinPermiso({ seccion }: { seccion: string }) {
  return (
    <AdminPageContainer maxWidth="narrow" padding="default">
      <AdminCardWrapper padding="lg" className="border-zinc-200/80 shadow-2xs text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100">
          <Lock className="h-4 w-4 text-zinc-500" />
        </div>
        <h1 className="text-sm font-semibold text-zinc-900">No tienes acceso a {seccion}</h1>
        <p className="mt-1 text-xs text-zinc-500">
          Tu rol no incluye este permiso. Si lo necesitas, pídeselo a quien administra el equipo.
        </p>
        <Link href="/admin" className="mt-4 inline-block text-xs font-medium text-zinc-900 underline">
          Volver al inicio del panel
        </Link>
      </AdminCardWrapper>
    </AdminPageContainer>
  );
}

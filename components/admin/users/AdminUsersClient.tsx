// File: frontend/components/admin/users/AdminUsersClient.tsx

'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { User } from '@/src/schemas/user.schema';
import { Pagination } from '@/src/schemas/pagination.schema';

import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { AdminFilterBar } from '@/src/components/admin/layout/admin-filter-bar';
import { AdminFilterDrawer } from '@/src/components/admin/layout/admin-filter-drawer';
import { AdminFormGroup, AdminInput } from '@/src/components/admin/layout/admin-form-group';
import { AdminTablePagination } from '@/src/components/admin/layout/admin-table-pagination';

import AgregarAlEquipoDialog from './AgregarAlEquipoDialog';
import UserTable from './UserTable';

export interface AdminUsersFilters {
  page: number;
  limit: number;
  nombre: string;
  email: string;
  telefono: string;
  numeroDocumento: string;
}

interface AdminUsersClientProps {
  users: User[];
  pagination: Pagination;
  currentFilters: AdminUsersFilters;
  rolesPersonalizados: { _id: string; nombre: string; rolBase: string }[];
  puedeGestionar: boolean;
  miId: string;
}

const EMPTY_ADVANCED = { email: '', telefono: '', numeroDocumento: '' };

export default function AdminUsersClient({
  users,
  pagination,
  currentFilters,
  rolesPersonalizados,
  puedeGestionar,
  miId,
}: AdminUsersClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const updateFilters = (newParams: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === '') {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    startTransition(() => {
      router.push(`/admin/users?${params.toString()}`);
    });
  };

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [tempFilters, setTempFilters] = useState({
    email: currentFilters.email,
    telefono: currentFilters.telefono,
    numeroDocumento: currentFilters.numeroDocumento,
  });

  const activeFilterCount = [
    currentFilters.nombre,
    currentFilters.email,
    currentFilters.telefono,
    currentFilters.numeroDocumento,
  ].filter(Boolean).length;

  const openDrawer = () => {
    // Sincroniza el formulario con los filtros vigentes de la URL
    setTempFilters({
      email: currentFilters.email,
      telefono: currentFilters.telefono,
      numeroDocumento: currentFilters.numeroDocumento,
    });
    setIsDrawerOpen(true);
  };

  const handleApplyDrawerFilters = () => {
    updateFilters({
      email: tempFilters.email.trim(),
      telefono: tempFilters.telefono.trim(),
      numeroDocumento: tempFilters.numeroDocumento.trim(),
      page: 1,
    });
  };

  const handleResetFilters = () => {
    setTempFilters(EMPTY_ADVANCED);
    startTransition(() => {
      router.push('/admin/users');
    });
  };

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-900">Equipo</span>
            <span className="text-[11px] text-zinc-400 font-medium">
              Personas con acceso al panel, POS o marcaje. Los compradores están en Clientes.
            </span>
          </div>
        }
      >
        {puedeGestionar ? <AgregarAlEquipoDialog rolesPersonalizados={rolesPersonalizados} /> : null}
      </AdminActionBar>

      <AdminFilterBar
        searchPlaceholder="Buscar por nombre..."
        searchValue={currentFilters.nombre}
        onSearchChange={(nombre) => updateFilters({ nombre, page: 1 })}
        activeCount={activeFilterCount}
        onToggleAdvanced={openDrawer}
        onReset={activeFilterCount > 0 ? handleResetFilters : undefined}
        onRefresh={() => startTransition(() => router.refresh())}
      />

      <AdminFilterDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Filtros avanzados"
        description="Filtra usuarios por correo, teléfono o número de documento."
        onApply={handleApplyDrawerFilters}
        onReset={() => setTempFilters(EMPTY_ADVANCED)}
      >
        <div className="space-y-3">
          <AdminFormGroup label="Correo">
            <AdminInput
              type="text"
              value={tempFilters.email}
              placeholder="Ej: cliente@correo.com"
              onChange={(e) => setTempFilters((prev) => ({ ...prev, email: e.target.value }))}
            />
          </AdminFormGroup>
          <AdminFormGroup label="Teléfono">
            <AdminInput
              type="text"
              value={tempFilters.telefono}
              placeholder="Ej: 987654321"
              onChange={(e) => setTempFilters((prev) => ({ ...prev, telefono: e.target.value }))}
            />
          </AdminFormGroup>
          <AdminFormGroup label="N° de documento">
            <AdminInput
              type="text"
              value={tempFilters.numeroDocumento}
              placeholder="DNI, RUC o CE"
              onChange={(e) =>
                setTempFilters((prev) => ({ ...prev, numeroDocumento: e.target.value }))
              }
            />
          </AdminFormGroup>
        </div>
      </AdminFilterDrawer>

      <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
        <UserTable
          users={users}
          rolesPersonalizados={rolesPersonalizados}
          puedeGestionar={puedeGestionar}
          miId={miId}
        />

        <AdminTablePagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          pageSize={currentFilters.limit}
          totalItems={pagination.total}
          onPageChange={(page) => updateFilters({ page })}
          onPageSizeChange={(limit) => updateFilters({ limit, page: 1 })}
        />
      </AdminCardWrapper>
    </AdminPageContainer>
  );
}

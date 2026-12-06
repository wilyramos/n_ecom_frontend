// File: frontend/src/modules/clientes/components/AdminClientesClient.tsx

'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ExternalLink, Repeat, ShoppingBag, UserCheck, UserRound, Users } from 'lucide-react';

import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { AdminFilterBar } from '@/src/components/admin/layout/admin-filter-bar';
import { AdminSelect } from '@/src/components/admin/layout/admin-form-group';
import { AdminStatsRow } from '@/src/components/admin/layout/admin-stats-row';
import {
  AdminTable,
  AdminTableHead,
  AdminTableHeaderCell,
  AdminTableCell,
  AdminTableEmpty,
} from '@/src/components/admin/layout/admin-table';
import { AdminTablePagination } from '@/src/components/admin/layout/admin-table-pagination';
import { formatDate } from '@/lib/utils';
import type { IFiltrosClientes, IRespuestaClientes } from '../types/cliente.types';
import NuevoClienteModal from '@/components/admin/users/NuevoClienteModal';

const SELECT_CLASS = 'h-7 py-0 px-2 text-[11px] font-medium text-zinc-700 bg-white border-zinc-200';
const soles = (n: number) =>
  `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface Props {
  respuesta: IRespuestaClientes;
  filtros: IFiltrosClientes;
  puedeExportar: boolean;
}

export default function AdminClientesClient({ respuesta, filtros, puedeExportar }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const { data, pagination, resumen } = respuesta;

  const actualizar = (nuevos: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(nuevos).forEach(([k, v]) => {
      if (v === undefined || v === '') params.delete(k);
      else params.set(k, String(v));
    });
    startTransition(() => router.push(`/admin/clientes?${params.toString()}`));
  };

  const filtrosActivos = [filtros.search, filtros.tipo, filtros.segmento].filter(Boolean).length;

  const exportar = () => {
    const params = new URLSearchParams();
    (['search', 'tipo', 'segmento', 'orden'] as const).forEach((k) => {
      if (filtros[k]) params.set(k, String(filtros[k]));
    });
    window.location.href = `/api/admin/clientes/exportar?${params.toString()}`;
  };

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-900">Clientes</span>
            <span className="text-[11px] text-zinc-400 font-medium">
              Ventas online acumuladas: {soles(resumen.totalGastado)}
            </span>
          </div>
        }
      >
        <NuevoClienteModal />
      </AdminActionBar>

      <AdminStatsRow
        stats={[
          {
            label: 'Clientes',
            value: resumen.total,
            icon: Users,
            iconColor: 'neutral',
            hint: `${resumen.registrados} registrados`,
            active: !filtros.tipo && !filtros.segmento,
            onClick: () => actualizar({ tipo: undefined, segmento: undefined, page: 1 }),
          },
          {
            label: 'Con compras',
            value: resumen.conCompras,
            icon: ShoppingBag,
            iconColor: 'emerald',
            active: filtros.segmento === 'con_compras',
            onClick: () => actualizar({ segmento: 'con_compras', page: 1 }),
          },
          {
            label: 'Recurrentes',
            value: resumen.recurrentes,
            icon: Repeat,
            iconColor: 'indigo',
            hint: '2+ compras',
            active: filtros.segmento === 'recurrentes',
            onClick: () => actualizar({ segmento: 'recurrentes', page: 1 }),
          },
          {
            label: 'Invitados',
            value: resumen.invitados,
            icon: UserRound,
            iconColor: 'amber',
            hint: 'sin cuenta',
            active: filtros.tipo === 'invitado',
            onClick: () => actualizar({ tipo: 'invitado', page: 1 }),
          },
        ]}
      />

      <AdminFilterBar
        searchPlaceholder="Buscar por nombre, correo, documento o teléfono..."
        searchValue={filtros.search}
        onSearchChange={(search) => actualizar({ search, page: 1 })}
        activeCount={filtrosActivos}
        onReset={filtrosActivos > 0 ? () => startTransition(() => router.push('/admin/clientes')) : undefined}
        onRefresh={() => startTransition(() => router.refresh())}
        onExport={puedeExportar ? exportar : undefined}
        filters={
          <div className="flex items-center gap-1.5 flex-wrap">
            <AdminSelect
              value={filtros.tipo}
              onChange={(e) => actualizar({ tipo: e.target.value, page: 1 })}
              className={`${SELECT_CLASS} w-32`}
            >
              <option value="">Tipo: Todos</option>
              <option value="registrado">Registrados</option>
              <option value="invitado">Invitados</option>
            </AdminSelect>
            <AdminSelect
              value={filtros.segmento}
              onChange={(e) => actualizar({ segmento: e.target.value, page: 1 })}
              className={`${SELECT_CLASS} w-36`}
            >
              <option value="">Compras: Todos</option>
              <option value="con_compras">Con compras</option>
              <option value="sin_compras">Sin compras</option>
              <option value="recurrentes">Recurrentes (2+)</option>
            </AdminSelect>
            <AdminSelect
              value={filtros.orden}
              onChange={(e) => actualizar({ orden: e.target.value, page: 1 })}
              className={`${SELECT_CLASS} w-40`}
            >
              <option value="reciente">Orden: Más recientes</option>
              <option value="gasto_desc">Mayor gasto</option>
              <option value="pedidos_desc">Más pedidos</option>
              <option value="nombre">Nombre (A-Z)</option>
            </AdminSelect>
          </div>
        }
      />

      <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
        <AdminTable className="min-w-[980px]">
          <AdminTableHead>
            <tr>
              <AdminTableHeaderCell width="250px">Cliente</AdminTableHeaderCell>
              <AdminTableHeaderCell width="140px">Documento</AdminTableHeaderCell>
              <AdminTableHeaderCell width="110px">Teléfono</AdminTableHeaderCell>
              <AdminTableHeaderCell width="100px">Tipo</AdminTableHeaderCell>
              <AdminTableHeaderCell width="90px" align="center">Pedidos</AdminTableHeaderCell>
              <AdminTableHeaderCell width="120px" align="right">Total gastado</AdminTableHeaderCell>
              <AdminTableHeaderCell width="120px">Último pedido</AdminTableHeaderCell>
              <AdminTableHeaderCell width="50px" align="right">Ver</AdminTableHeaderCell>
            </tr>
          </AdminTableHead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {data.length === 0 ? (
              <AdminTableEmpty
                title="No se encontraron clientes"
                description="Intenta cambiar los términos de búsqueda o los filtros aplicados."
                colSpan={8}
              />
            ) : (
              data.map((c) => {
                const href = `/admin/clientes/ficha?${new URLSearchParams({ email: c.email })}`;
                const nombre = [c.nombre, c.apellidos].filter(Boolean).join(' ') || 'Sin nombre';
                return (
                  <tr key={c.email} className="hover:bg-zinc-50/60 transition-colors text-xs">
                    <AdminTableCell>
                      <div className="flex flex-col min-w-0 pr-2">
                        <Link href={href} className="font-medium text-zinc-900 truncate hover:underline" title={nombre}>
                          {nombre}
                        </Link>
                        <span className="text-[10.5px] text-zinc-400 truncate">{c.email}</span>
                      </div>
                    </AdminTableCell>
                    <AdminTableCell>
                      {c.numeroDocumento ? (
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 border border-zinc-200/80">
                            {c.tipoDocumento || 'DOC'}
                          </span>
                          <span className="text-[11.5px] text-zinc-700">{c.numeroDocumento}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-400 text-[11px]">—</span>
                      )}
                    </AdminTableCell>
                    <AdminTableCell className="text-zinc-700 text-[11.5px]">
                      {c.telefono || <span className="text-zinc-400 text-[11px]">—</span>}
                    </AdminTableCell>
                    <AdminTableCell>
                      {c.registrado ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                          <UserCheck className="h-3 w-3" /> Registrado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-zinc-500">
                          <UserRound className="h-3 w-3" /> Invitado
                        </span>
                      )}
                    </AdminTableCell>
                    <AdminTableCell align="center" className="text-zinc-700">
                      <span className="font-semibold text-zinc-900">{c.pedidosPagados}</span>
                      {c.pedidos > c.pedidosPagados && (
                        <span className="text-[10.5px] text-zinc-400"> / {c.pedidos}</span>
                      )}
                    </AdminTableCell>
                    <AdminTableCell align="right" bold className="text-zinc-950">
                      {soles(c.totalGastado)}
                    </AdminTableCell>
                    <AdminTableCell className="text-zinc-500 text-[11.5px]">
                      {c.ultimoPedido ? formatDate(c.ultimoPedido) : <span className="text-zinc-400">Sin pedidos</span>}
                    </AdminTableCell>
                    <AdminTableCell align="right">
                      <Link
                        href={href}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                        title="Ver ficha del cliente"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </AdminTableCell>
                  </tr>
                );
              })
            )}
          </tbody>
        </AdminTable>

        <AdminTablePagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          pageSize={pagination.limit}
          totalItems={pagination.total}
          onPageChange={(page) => actualizar({ page })}
          onPageSizeChange={(limit) => actualizar({ limit, page: 1 })}
        />
      </AdminCardWrapper>
    </AdminPageContainer>
  );
}

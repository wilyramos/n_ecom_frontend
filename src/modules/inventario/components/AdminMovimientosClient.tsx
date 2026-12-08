// File: frontend/src/modules/inventario/components/AdminMovimientosClient.tsx

'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { History, Warehouse, X } from 'lucide-react';

import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { AdminFilterBar } from '@/src/components/admin/layout/admin-filter-bar';
import { AdminFilterDrawer } from '@/src/components/admin/layout/admin-filter-drawer';
import { AdminFormGroup, AdminInput, AdminSelect } from '@/src/components/admin/layout/admin-form-group';
import {
  AdminTable,
  AdminTableHead,
  AdminTableHeaderCell,
  AdminTableCell,
  AdminTableEmpty,
} from '@/src/components/admin/layout/admin-table';
import { AdminTablePagination } from '@/src/components/admin/layout/admin-table-pagination';
import { cn } from '@/lib/utils';
import InventarioTabs from './InventarioTabs';
import { descargarCsv } from '@/src/modules/transferencia/exportar';
import {
  TIPOS_MOVIMIENTO,
  type IFiltrosMovimientos,
  type IMovimiento,
  type IRespuestaMovimientos,
  type TipoMovimiento,
} from '../types/inventario.types';

const SELECT_CLASS = 'h-7 py-0 px-2 text-[11px] font-medium text-zinc-700 bg-white border-zinc-200';

const COLOR_TIPO: Partial<Record<TipoMovimiento, string>> = {
  venta_online: 'bg-blue-50 text-blue-700 border-blue-200',
  venta_pos: 'bg-blue-50 text-blue-700 border-blue-200',
  cancelacion_online: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  devolucion_online: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  devolucion_pos: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  compra: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  stock_inicial: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ajuste_entrada: 'bg-amber-50 text-amber-700 border-amber-200',
  ajuste_salida: 'bg-amber-50 text-amber-700 border-amber-200',
  ajuste_conteo: 'bg-amber-50 text-amber-700 border-amber-200',
  edicion_producto: 'bg-violet-50 text-violet-700 border-violet-200',
};

const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString('es-PE', {
    timeZone: 'America/Lima',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

function Referencia({ m }: { m: IMovimiento }) {
  const ref = m.referencia;
  if (!ref) return <span className="text-zinc-400">—</span>;
  if (ref.modelo === 'Pedido') {
    return (
      <Link href={`/admin/pedidos/${ref.codigo || ref.id}`} className="font-medium text-zinc-900 hover:underline">
        Pedido #{ref.codigo}
      </Link>
    );
  }
  if (ref.modelo === 'Sale') return <span className="text-zinc-700">Venta {ref.codigo ?? ''}</span>;
  return <span className="text-zinc-700">Compra</span>;
}

interface Props {
  respuesta: IRespuestaMovimientos;
  filtros: IFiltrosMovimientos;
  /** Nombre del producto cuando se filtra por uno (para mostrarlo en la barra) */
  productoFiltrado: string | null;
}

export default function AdminMovimientosClient({ respuesta, filtros, productoFiltrado }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [fechas, setFechas] = useState({ dateFrom: filtros.dateFrom, dateTo: filtros.dateTo });
  const { data, pagination } = respuesta;

  const actualizar = (nuevos: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(nuevos).forEach(([k, v]) => {
      if (v === undefined || v === '') params.delete(k);
      else params.set(k, String(v));
    });
    startTransition(() => router.push(`/admin/inventario/movimientos?${params.toString()}`));
  };

  const filtrosActivos = [
    filtros.search,
    filtros.tipo,
    filtros.productoId,
    filtros.dateFrom || filtros.dateTo,
  ].filter(Boolean).length;

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2">
              <Warehouse className="h-4 w-4 text-zinc-500" />
              <span className="text-xs font-semibold text-zinc-900">Inventario</span>
            </div>
            <InventarioTabs activo="movimientos" />
            {productoFiltrado && (
              <span className="inline-flex min-w-0 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] text-zinc-700">
                <History className="h-3 w-3 shrink-0 text-zinc-400" />
                <span className="truncate">{productoFiltrado}</span>
                <button
                  type="button"
                  onClick={() => actualizar({ productoId: undefined, varianteId: undefined, page: 1 })}
                  className="text-zinc-400 hover:text-zinc-900 cursor-pointer"
                  title="Quitar filtro de producto"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        }
      >
        {null}
      </AdminActionBar>

      <AdminFilterBar
        searchPlaceholder="Buscar por producto, SKU o código de pedido/venta..."
        searchValue={filtros.search}
        onSearchChange={(search) => actualizar({ search, page: 1 })}
        activeCount={filtrosActivos}
        onToggleAdvanced={() => {
          setFechas({ dateFrom: filtros.dateFrom, dateTo: filtros.dateTo });
          setDrawerAbierto(true);
        }}
        onReset={
          filtrosActivos > 0 ? () => startTransition(() => router.push('/admin/inventario/movimientos')) : undefined
        }
        onRefresh={() => startTransition(() => router.refresh())}
        onExport={() =>
          descargarCsv('kardex', {
            search: filtros.search,
            tipo: filtros.tipo,
            productoId: filtros.productoId,
            varianteId: filtros.varianteId,
            dateFrom: filtros.dateFrom,
            dateTo: filtros.dateTo,
          })
        }
        filters={
          <AdminSelect
            value={filtros.tipo}
            onChange={(e) => actualizar({ tipo: e.target.value, page: 1 })}
            className={`${SELECT_CLASS} w-44`}
          >
            <option value="">Tipo: Todos</option>
            {Object.entries(TIPOS_MOVIMIENTO).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </AdminSelect>
        }
      />

      <AdminFilterDrawer
        isOpen={drawerAbierto}
        onClose={() => setDrawerAbierto(false)}
        title="Filtros avanzados"
        description="Filtra los movimientos por rango de fechas."
        onApply={() => actualizar({ ...fechas, page: 1 })}
        onReset={() => setFechas({ dateFrom: '', dateTo: '' })}
      >
        <div className="space-y-3">
          <AdminFormGroup label="Desde">
            <AdminInput
              type="date"
              value={fechas.dateFrom}
              max={fechas.dateTo || undefined}
              onChange={(e) => setFechas((p) => ({ ...p, dateFrom: e.target.value }))}
            />
          </AdminFormGroup>
          <AdminFormGroup label="Hasta">
            <AdminInput
              type="date"
              value={fechas.dateTo}
              min={fechas.dateFrom || undefined}
              onChange={(e) => setFechas((p) => ({ ...p, dateTo: e.target.value }))}
            />
          </AdminFormGroup>
        </div>
      </AdminFilterDrawer>

      <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
        <AdminTable className="min-w-[1080px]">
          <AdminTableHead>
            <tr>
              <AdminTableHeaderCell width="140px">Fecha</AdminTableHeaderCell>
              <AdminTableHeaderCell width="280px">Producto</AdminTableHeaderCell>
              <AdminTableHeaderCell width="150px">Tipo</AdminTableHeaderCell>
              <AdminTableHeaderCell width="80px" align="right">Cantidad</AdminTableHeaderCell>
              <AdminTableHeaderCell width="80px" align="right">Stock</AdminTableHeaderCell>
              <AdminTableHeaderCell width="140px">Referencia</AdminTableHeaderCell>
              <AdminTableHeaderCell width="200px">Usuario / motivo</AdminTableHeaderCell>
            </tr>
          </AdminTableHead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {data.length === 0 ? (
              <AdminTableEmpty
                title="Sin movimientos"
                description="Los movimientos se registran desde que se activó el módulo de inventario."
                colSpan={7}
              />
            ) : (
              data.map((m) => (
                <tr key={m._id} className="hover:bg-zinc-50/60 transition-colors text-xs">
                  <AdminTableCell className="text-zinc-500 text-[11.5px]">{fechaHora(m.createdAt)}</AdminTableCell>
                  <AdminTableCell>
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="truncate font-medium text-zinc-900" title={m.productoNombre}>
                        {m.productoNombre}
                      </span>
                      <span className="truncate text-[10.5px] text-zinc-400">
                        {[m.varianteNombre, m.sku].filter(Boolean).join(' · ') || 'Sin variantes'}
                      </span>
                    </div>
                  </AdminTableCell>
                  <AdminTableCell>
                    <span
                      className={cn(
                        'inline-flex rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold',
                        COLOR_TIPO[m.tipo] ?? 'bg-zinc-100 text-zinc-700 border-zinc-200'
                      )}
                    >
                      {TIPOS_MOVIMIENTO[m.tipo] ?? m.tipo}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell
                    align="right"
                    className={cn('text-sm font-semibold', m.cantidad > 0 ? 'text-emerald-600' : 'text-rose-600')}
                  >
                    {m.cantidad > 0 ? `+${m.cantidad}` : m.cantidad}
                  </AdminTableCell>
                  <AdminTableCell align="right" className="text-zinc-700">
                    {m.stockResultante ?? '—'}
                  </AdminTableCell>
                  <AdminTableCell>
                    <Referencia m={m} />
                  </AdminTableCell>
                  <AdminTableCell>
                    <div className="flex flex-col min-w-0">
                      <span className="truncate text-zinc-700">
                        {m.usuario ? [m.usuario.nombre, m.usuario.apellidos].filter(Boolean).join(' ') : 'Sistema'}
                      </span>
                      {m.motivo && (
                        <span className="truncate text-[10.5px] text-zinc-400" title={m.motivo}>
                          {m.motivo}
                        </span>
                      )}
                    </div>
                  </AdminTableCell>
                </tr>
              ))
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

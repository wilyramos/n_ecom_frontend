// File: frontend/src/modules/inventario/components/AdminInventarioClient.tsx

'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  AlertTriangle,
  Boxes,
  DollarSign,
  History,
  ImageIcon,
  PackageX,
  RefreshCcw,
  SlidersHorizontal,
  Warehouse,
} from 'lucide-react';

import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { AdminFilterBar } from '@/src/components/admin/layout/admin-filter-bar';
import { AdminFilterDrawer } from '@/src/components/admin/layout/admin-filter-drawer';
import { AdminFormGroup, AdminInput, AdminSelect } from '@/src/components/admin/layout/admin-form-group';
import { AdminStatsRow } from '@/src/components/admin/layout/admin-stats-row';
import {
  AdminTable,
  AdminTableHead,
  AdminTableHeaderCell,
  AdminTableCell,
  AdminTableEmpty,
} from '@/src/components/admin/layout/admin-table';
import { AdminTablePagination } from '@/src/components/admin/layout/admin-table-pagination';
import { cn } from '@/lib/utils';
import { recalcularTotalesAction } from '../actions/inventario.actions';
import AjusteStockDialog from './AjusteStockDialog';
import InventarioTabs from './InventarioTabs';
import ImportarCsvDialog from '@/src/modules/transferencia/components/ImportarCsvDialog';
import { descargarCsv } from '@/src/modules/transferencia/exportar';
import type { EstadoStock, IFilaStock, IFiltrosStock, IRespuestaStock } from '../types/inventario.types';

const SELECT_CLASS = 'h-7 py-0 px-2 text-[11px] font-medium text-zinc-700 bg-white border-zinc-200';
const soles = (n: number) =>
  `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const ESTADOS: Record<EstadoStock, { label: string; className: string }> = {
  agotado: { label: 'Agotado', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  bajo: { label: 'Stock bajo', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  disponible: { label: 'Disponible', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

interface Props {
  respuesta: IRespuestaStock;
  filtros: IFiltrosStock;
  categorias: { _id: string; nombre: string }[];
  esAdmin: boolean;
}

export default function AdminInventarioClient({ respuesta, filtros, categorias, esAdmin }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [recalculando, startRecalculo] = useTransition();
  const [filaAjuste, setFilaAjuste] = useState<IFilaStock | null>(null);
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [importarAbierto, setImportarAbierto] = useState(false);
  const [umbralTemp, setUmbralTemp] = useState(String(filtros.umbral));
  const [inactivosTemp, setInactivosTemp] = useState(filtros.inactivos);
  const { data, pagination, resumen } = respuesta;

  const actualizar = (nuevos: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(nuevos).forEach(([k, v]) => {
      if (v === undefined || v === '') params.delete(k);
      else params.set(k, String(v));
    });
    startTransition(() => router.push(`/admin/inventario?${params.toString()}`));
  };

  const filtrosActivos = [
    filtros.search,
    filtros.categoria,
    filtros.estado,
    filtros.umbral !== 5 ? 'umbral' : '',
    filtros.inactivos ? 'inactivos' : '',
  ].filter(Boolean).length;

  // Mismos filtros de la pantalla para la exportación
  const exportar = () =>
    descargarCsv('inventario', {
      search: filtros.search,
      categoria: filtros.categoria,
      estado: filtros.estado,
      umbral: filtros.umbral,
      orden: filtros.orden,
      inactivos: filtros.inactivos ? 'true' : undefined,
    });

  const recalcular = () => {
    if (!confirm('¿Recalcular el stock total de los productos con variantes como la suma de sus variantes?')) return;
    startRecalculo(async () => {
      const res = await recalcularTotalesAction();
      if (res.success) {
        toast.success(res.message ?? 'Totales recalculados');
        router.refresh();
      } else {
        toast.error(res.message ?? 'No se pudo recalcular');
      }
    });
  };

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Warehouse className="h-4 w-4 text-zinc-500" />
              <span className="text-xs font-semibold text-zinc-900">Inventario</span>
            </div>
            <InventarioTabs activo="stock" />
          </div>
        }
      >
        {esAdmin && (
          <AdminButton
            variant="outline"
            size="sm"
            icon={RefreshCcw}
            onClick={recalcular}
            disabled={recalculando}
            title="Iguala el stock total de cada producto a la suma de sus variantes"
          >
            {recalculando ? 'Recalculando...' : 'Recalcular totales'}
          </AdminButton>
        )}
      </AdminActionBar>

      <AdminStatsRow
        stats={[
          {
            label: 'Agotados',
            value: resumen.agotados,
            icon: PackageX,
            iconColor: 'amber',
            hint: `de ${resumen.totalSkus}`,
            active: filtros.estado === 'agotado',
            onClick: () => actualizar({ estado: filtros.estado === 'agotado' ? undefined : 'agotado', page: 1 }),
          },
          {
            label: `Stock bajo (≤ ${filtros.umbral})`,
            value: resumen.bajos,
            icon: AlertTriangle,
            iconColor: 'blue',
            active: filtros.estado === 'bajo',
            onClick: () => actualizar({ estado: filtros.estado === 'bajo' ? undefined : 'bajo', page: 1 }),
          },
          {
            label: 'Unidades',
            value: resumen.unidades.toLocaleString('es-PE'),
            icon: Boxes,
            iconColor: 'indigo',
            hint: `${resumen.totalSkus} SKUs`,
            active: !filtros.estado,
            onClick: () => actualizar({ estado: undefined, page: 1 }),
          },
          {
            label: 'Valor a precio de venta',
            value: soles(resumen.valorVenta),
            icon: DollarSign,
            iconColor: 'emerald',
          },
        ]}
      />

      <AdminFilterBar
        searchPlaceholder="Buscar por producto, variante o SKU..."
        searchValue={filtros.search}
        onSearchChange={(search) => actualizar({ search, page: 1 })}
        activeCount={filtrosActivos}
        onToggleAdvanced={() => {
          setUmbralTemp(String(filtros.umbral));
          setInactivosTemp(filtros.inactivos);
          setDrawerAbierto(true);
        }}
        onReset={filtrosActivos > 0 ? () => startTransition(() => router.push('/admin/inventario')) : undefined}
        onRefresh={() => startTransition(() => router.refresh())}
        onExport={exportar}
        onImport={esAdmin ? () => setImportarAbierto(true) : undefined}
        filters={
          <div className="flex items-center gap-1.5 flex-wrap">
            <AdminSelect
              value={filtros.categoria}
              onChange={(e) => actualizar({ categoria: e.target.value, page: 1 })}
              className={`${SELECT_CLASS} w-40`}
            >
              <option value="">Categoría: Todas</option>
              {categorias.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.nombre}
                </option>
              ))}
            </AdminSelect>
            <AdminSelect
              value={filtros.estado}
              onChange={(e) => actualizar({ estado: e.target.value, page: 1 })}
              className={`${SELECT_CLASS} w-32`}
            >
              <option value="">Estado: Todos</option>
              <option value="agotado">Agotados</option>
              <option value="bajo">Stock bajo</option>
              <option value="disponible">Disponibles</option>
            </AdminSelect>
            <AdminSelect
              value={filtros.orden}
              onChange={(e) => actualizar({ orden: e.target.value, page: 1 })}
              className={`${SELECT_CLASS} w-40`}
            >
              <option value="stock_asc">Orden: Menor stock</option>
              <option value="stock_desc">Mayor stock</option>
              <option value="nombre">Nombre (A-Z)</option>
              <option value="valor_desc">Mayor valor</option>
            </AdminSelect>
          </div>
        }
      />

      <AdminFilterDrawer
        isOpen={drawerAbierto}
        onClose={() => setDrawerAbierto(false)}
        title="Filtros avanzados"
        description="Define desde cuántas unidades se considera stock bajo."
        onApply={() => {
          const umbral = Math.max(0, Math.trunc(Number(umbralTemp) || 0));
          actualizar({ umbral: umbral === 5 ? undefined : umbral, inactivos: inactivosTemp ? 'true' : undefined, page: 1 });
        }}
        onReset={() => {
          setUmbralTemp('5');
          setInactivosTemp(false);
        }}
      >
        <div className="space-y-4">
          <AdminFormGroup label="Stock bajo: hasta cuántas unidades">
            <AdminInput
              type="number"
              min={0}
              max={1000}
              value={umbralTemp}
              onChange={(e) => setUmbralTemp(e.target.value)}
            />
          </AdminFormGroup>
          <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={inactivosTemp}
              onChange={(e) => setInactivosTemp(e.target.checked)}
              className="h-3.5 w-3.5 accent-zinc-900"
            />
            Incluir productos inactivos
          </label>
        </div>
      </AdminFilterDrawer>

      <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
        <AdminTable className="min-w-[960px]">
          <AdminTableHead>
            <tr>
              <AdminTableHeaderCell width="320px">Producto</AdminTableHeaderCell>
              <AdminTableHeaderCell width="120px">SKU</AdminTableHeaderCell>
              <AdminTableHeaderCell width="130px">Categoría</AdminTableHeaderCell>
              <AdminTableHeaderCell width="110px" align="right">Precio</AdminTableHeaderCell>
              <AdminTableHeaderCell width="80px" align="center">Stock</AdminTableHeaderCell>
              <AdminTableHeaderCell width="110px">Estado</AdminTableHeaderCell>
              <AdminTableHeaderCell width="90px" align="right">Acciones</AdminTableHeaderCell>
            </tr>
          </AdminTableHead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {data.length === 0 ? (
              <AdminTableEmpty
                title="No se encontraron productos"
                description="Intenta cambiar los términos de búsqueda o los filtros aplicados."
                colSpan={7}
              />
            ) : (
              data.map((f) => {
                const estado = ESTADOS[f.estado];
                const kardex = `/admin/inventario/movimientos?${new URLSearchParams({
                  productoId: f.productoId,
                  ...(f.varianteId ? { varianteId: f.varianteId } : {}),
                })}`;
                return (
                  <tr
                    key={`${f.productoId}-${f.varianteId ?? ''}`}
                    className={cn('hover:bg-zinc-50/60 transition-colors text-xs', !f.isActive && 'opacity-60')}
                  >
                    <AdminTableCell>
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        {f.imagen ? (
                          <Image
                            src={f.imagen}
                            alt={f.nombre}
                            width={36}
                            height={36}
                            className="h-9 w-9 shrink-0 rounded-md border border-zinc-200/80 bg-zinc-50 object-contain"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200/80 bg-zinc-50">
                            <ImageIcon className="h-3.5 w-3.5 text-zinc-300" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${f.productoId}`}
                            className="block truncate font-medium text-zinc-900 hover:underline"
                            title={f.nombre}
                          >
                            {f.nombre}
                          </Link>
                          <span className="block truncate text-[10.5px] text-zinc-400">
                            {f.varianteNombre ?? 'Sin variantes'}
                            {!f.isActive && ' · Inactivo'}
                          </span>
                        </div>
                      </div>
                    </AdminTableCell>
                    <AdminTableCell className="font-mono text-[11px] text-zinc-500">{f.sku ?? '—'}</AdminTableCell>
                    <AdminTableCell className="text-zinc-600">{f.categoria ?? '—'}</AdminTableCell>
                    <AdminTableCell align="right" className="text-zinc-800">{soles(f.precio)}</AdminTableCell>
                    <AdminTableCell
                      align="center"
                      className={cn(
                        'text-sm font-semibold',
                        f.estado === 'agotado' ? 'text-rose-600' : f.estado === 'bajo' ? 'text-amber-600' : 'text-zinc-900'
                      )}
                    >
                      {f.stock}
                    </AdminTableCell>
                    <AdminTableCell>
                      <span className={cn('inline-flex rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold', estado.className)}>
                        {estado.label}
                      </span>
                    </AdminTableCell>
                    <AdminTableCell align="right">
                      <div className="flex justify-end gap-1">
                        {esAdmin && (
                          <AdminButton
                            variant="ghost"
                            size="icon"
                            title="Ajustar stock"
                            onClick={() => setFilaAjuste(f)}
                            className="h-6 w-6 text-zinc-400 hover:text-zinc-900"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                          </AdminButton>
                        )}
                        <Link
                          href={kardex}
                          title="Ver movimientos (kardex)"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                        >
                          <History className="h-3.5 w-3.5" />
                        </Link>
                      </div>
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

      <AjusteStockDialog fila={filaAjuste} onClose={() => setFilaAjuste(null)} />

      {esAdmin && (
        <ImportarCsvDialog
          open={importarAbierto}
          onOpenChange={setImportarAbierto}
          recurso="inventario"
          titulo="Importar conteo de inventario"
          conMotivo
          onDescargarPlantilla={exportar}
          ayuda={
            <>
              <p>
                Cada fila fija el stock al número de la columna <strong>Stock</strong> (conteo físico). Se identifica por{' '}
                <strong>variante_id</strong>, <strong>producto_id</strong> o <strong>SKU</strong>.
              </p>
              <p>Las filas con el stock vacío se omiten. Cada cambio queda registrado en el kardex con el motivo.</p>
            </>
          }
        />
      )}
    </AdminPageContainer>
  );
}

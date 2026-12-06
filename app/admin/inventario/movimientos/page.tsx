// File: frontend/app/admin/inventario/movimientos/page.tsx

import { verifySession } from '@/src/auth/dal';
import { getMovimientos } from '@/src/modules/inventario/services/inventario.service';
import AdminMovimientosClient from '@/src/modules/inventario/components/AdminMovimientosClient';
import { getMisPermisos } from '@/src/modules/roles/services/roles.service';
import SinPermiso from '@/src/modules/roles/components/SinPermiso';
import {
  TIPOS_MOVIMIENTO,
  type IFiltrosMovimientos,
  type TipoMovimiento,
} from '@/src/modules/inventario/types/inventario.types';

export const metadata = { title: 'Movimientos de inventario - Panel de Administración' };

const esId = (v?: string) => /^[0-9a-fA-F]{24}$/.test(v ?? '');
const esFecha = (v?: string) => /^\d{4}-\d{2}-\d{2}$/.test(v ?? '');

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function MovimientosInventarioPage({ searchParams }: PageProps) {
  const session = await verifySession();
  if (!(await getMisPermisos()).includes('inventario.ver')) return <SinPermiso seccion="inventario" />;
  const q = await searchParams;

  const filtros: IFiltrosMovimientos = {
    page: Math.max(1, Number(q.page) || 1),
    limit: Math.min(100, Math.max(1, Number(q.limit) || 20)),
    search: q.search?.trim() || '',
    tipo: q.tipo && q.tipo in TIPOS_MOVIMIENTO ? (q.tipo as TipoMovimiento) : '',
    productoId: esId(q.productoId) ? (q.productoId as string) : '',
    varianteId: esId(q.varianteId) ? (q.varianteId as string) : '',
    dateFrom: esFecha(q.dateFrom) ? (q.dateFrom as string) : '',
    dateTo: esFecha(q.dateTo) ? (q.dateTo as string) : '',
  };

  const respuesta = (await getMovimientos(filtros, session.token)) ?? {
    data: [],
    pagination: { total: 0, page: filtros.page, limit: filtros.limit, totalPages: 1 },
  };

  const primero = respuesta.data[0];
  const productoFiltrado = filtros.productoId
    ? primero
      ? [primero.productoNombre, filtros.varianteId ? primero.varianteNombre : null].filter(Boolean).join(' · ')
      : 'Producto seleccionado'
    : null;

  return <AdminMovimientosClient respuesta={respuesta} filtros={filtros} productoFiltrado={productoFiltrado} />;
}

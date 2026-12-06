// File: frontend/app/admin/inventario/page.tsx

import { verifySession } from '@/src/auth/dal';
import { getStock } from '@/src/modules/inventario/services/inventario.service';
import { getCategories } from '@/src/services/categorys';
import AdminInventarioClient from '@/src/modules/inventario/components/AdminInventarioClient';
import { getMisPermisos } from '@/src/modules/roles/services/roles.service';
import SinPermiso from '@/src/modules/roles/components/SinPermiso';
import type { EstadoStock, IFiltrosStock, OrdenStock } from '@/src/modules/inventario/types/inventario.types';

export const metadata = { title: 'Inventario - Panel de Administración' };

const ESTADOS: EstadoStock[] = ['agotado', 'bajo', 'disponible'];
const ORDENES: OrdenStock[] = ['stock_asc', 'stock_desc', 'nombre', 'valor_desc'];

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminInventarioPage({ searchParams }: PageProps) {
  const session = await verifySession();
  const permisos = await getMisPermisos();
  if (!permisos.includes('inventario.ver')) return <SinPermiso seccion="inventario" />;
  const q = await searchParams;

  const umbral = Number(q.umbral);
  const filtros: IFiltrosStock = {
    page: Math.max(1, Number(q.page) || 1),
    limit: Math.min(100, Math.max(1, Number(q.limit) || 20)),
    search: q.search?.trim() || '',
    categoria: /^[0-9a-fA-F]{24}$/.test(q.categoria ?? '') ? (q.categoria as string) : '',
    estado: ESTADOS.includes(q.estado as EstadoStock) ? (q.estado as EstadoStock) : '',
    umbral: Number.isInteger(umbral) && umbral >= 0 && umbral <= 1000 ? umbral : 5,
    orden: ORDENES.includes(q.orden as OrdenStock) ? (q.orden as OrdenStock) : 'stock_asc',
    inactivos: q.inactivos === 'true',
  };

  const [respuesta, categorias] = await Promise.all([
    getStock(filtros, session.token),
    getCategories().catch(() => []),
  ]);

  return (
    <AdminInventarioClient
      respuesta={
        respuesta ?? {
          data: [],
          pagination: { total: 0, page: filtros.page, limit: filtros.limit, totalPages: 1 },
          resumen: { totalSkus: 0, agotados: 0, bajos: 0, unidades: 0, valorCosto: 0, valorVenta: 0 },
          umbral: filtros.umbral,
        }
      }
      filtros={filtros}
      categorias={(categorias ?? []).map((c: { _id: string; nombre: string }) => ({ _id: c._id, nombre: c.nombre }))}
      esAdmin={permisos.includes('inventario.ajustar')}
    />
  );
}

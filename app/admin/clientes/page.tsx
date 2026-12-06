// File: frontend/app/admin/clientes/page.tsx

import { verifySession } from '@/src/auth/dal';
import { getAdminClientes } from '@/src/modules/clientes/services/clientes.service';
import AdminClientesClient from '@/src/modules/clientes/components/AdminClientesClient';
import { getMisPermisos } from '@/src/modules/roles/services/roles.service';
import SinPermiso from '@/src/modules/roles/components/SinPermiso';
import type {
  IFiltrosClientes,
  OrdenClientes,
  SegmentoCliente,
  TipoCliente,
} from '@/src/modules/clientes/types/cliente.types';

export const metadata = { title: 'Clientes - Panel de Administración' };

const TIPOS: TipoCliente[] = ['registrado', 'invitado'];
const SEGMENTOS: SegmentoCliente[] = ['con_compras', 'sin_compras', 'recurrentes'];
const ORDENES: OrdenClientes[] = ['reciente', 'gasto_desc', 'pedidos_desc', 'nombre'];

const elegir = <T extends string>(valor: string | undefined, permitidos: T[]): T | '' =>
  permitidos.includes(valor as T) ? (valor as T) : '';

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminClientesPage({ searchParams }: PageProps) {
  const session = await verifySession();
  const permisos = await getMisPermisos();
  if (!permisos.includes('clientes.ver')) return <SinPermiso seccion="clientes" />;
  const q = await searchParams;

  const filtros: IFiltrosClientes = {
    page: Math.max(1, Number(q.page) || 1),
    limit: Math.min(100, Math.max(1, Number(q.limit) || 20)),
    search: q.search?.trim() || '',
    tipo: elegir(q.tipo, TIPOS),
    segmento: elegir(q.segmento, SEGMENTOS),
    orden: elegir(q.orden, ORDENES) || 'reciente',
  };

  const respuesta = (await getAdminClientes(filtros, session.token)) ?? {
    data: [],
    pagination: { total: 0, page: filtros.page, limit: filtros.limit, totalPages: 1 },
    resumen: { total: 0, registrados: 0, invitados: 0, conCompras: 0, recurrentes: 0, totalGastado: 0 },
  };

  return (
    <AdminClientesClient
      respuesta={respuesta}
      filtros={filtros}
      puedeExportar={permisos.includes('clientes.exportar')}
    />
  );
}

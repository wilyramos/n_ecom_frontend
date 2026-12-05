// File: frontend/src/modules/clientes/services/clientes.service.ts

import 'server-only';
import type { IClienteDetalle, IFiltrosClientes, IRespuestaClientes } from '../types/cliente.types';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

/** Convierte los filtros de la página en query params (omite los vacíos) */
export function clientesQuery(f: Partial<IFiltrosClientes>): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  });
  return params;
}

export async function getAdminClientes(
  filtros: IFiltrosClientes,
  token: string
): Promise<IRespuestaClientes | null> {
  try {
    const res = await fetch(`${API_URL}/clientes?${clientesQuery(filtros)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) {
      console.error('[getAdminClientes] HTTP', res.status);
      return null;
    }
    const json = await res.json();
    return { data: json.data, pagination: json.pagination, resumen: json.resumen };
  } catch (error) {
    console.error('[getAdminClientes] Error:', error);
    return null;
  }
}

/** Devuelve null si el cliente no existe (404) */
export async function getClienteDetalle(email: string, token: string): Promise<IClienteDetalle | null> {
  const res = await fetch(`${API_URL}/clientes/detalle?${new URLSearchParams({ email })}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (res.status === 404 || res.status === 400) return null;
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'No se pudo cargar el cliente');
  return json.data as IClienteDetalle;
}

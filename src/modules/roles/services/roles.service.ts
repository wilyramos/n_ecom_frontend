// File: frontend/src/modules/roles/services/roles.service.ts

import 'server-only';
import { cache } from 'react';
import { getTokenOptional } from '@/src/auth/dal';
import type { CatalogoPermisos, Permiso, RolPersonalizado } from '../types/roles.types';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

async function get<T>(path: string): Promise<T | null> {
  const token = await getTokenOptional();
  if (!token) return null;
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data as T;
  } catch (error) {
    console.error(`[roles.service] ${path}:`, error);
    return null;
  }
}

/** Permisos efectivos del usuario autenticado (una vez por petición) */
export const getMisPermisos = cache(async (): Promise<Permiso[]> => {
  const data = await get<{ permisos: Permiso[] }>('/roles/mis-permisos');
  return data?.permisos ?? [];
});

export const getCatalogoPermisos = cache(async (): Promise<CatalogoPermisos | null> => get('/roles/catalogo'));

/** Roles personalizados (requiere "roles.gestionar" o "usuarios.gestionar") */
export async function getRolesPersonalizados(): Promise<RolPersonalizado[]> {
  return (await get<RolPersonalizado[]>('/roles')) ?? [];
}

// File: frontend/src/modules/inventario/services/inventario.service.ts

import 'server-only';
import type {
  IFiltrosMovimientos,
  IFiltrosStock,
  IRespuestaMovimientos,
  IRespuestaStock,
} from '../types/inventario.types';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

const query = (f: Record<string, unknown>) => {
  const params = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== false) params.set(k, String(v));
  });
  return params.toString();
};

export async function getStock(f: IFiltrosStock, token: string): Promise<IRespuestaStock | null> {
  try {
    const res = await fetch(`${API_URL}/inventario/stock?${query({ ...f })}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) {
      console.error('[getStock] HTTP', res.status);
      return null;
    }
    const json = await res.json();
    return { data: json.data, pagination: json.pagination, resumen: json.resumen, umbral: json.umbral };
  } catch (error) {
    console.error('[getStock] Error:', error);
    return null;
  }
}

export async function getMovimientos(
  f: IFiltrosMovimientos,
  token: string
): Promise<IRespuestaMovimientos | null> {
  try {
    const res = await fetch(`${API_URL}/inventario/movimientos?${query({ ...f })}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) {
      console.error('[getMovimientos] HTTP', res.status);
      return null;
    }
    const json = await res.json();
    return { data: json.data, pagination: json.pagination };
  } catch (error) {
    console.error('[getMovimientos] Error:', error);
    return null;
  }
}

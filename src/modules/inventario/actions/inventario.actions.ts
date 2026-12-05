// File: frontend/src/modules/inventario/actions/inventario.actions.ts

'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { IAjusteStockInput, IResultadoAjuste } from '../types/inventario.types';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

interface IAccionResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

async function enviar<T>(path: string, body?: unknown): Promise<IAccionResponse<T>> {
  try {
    const token = (await cookies()).get('ecommerce-token')?.value;
    const res = await fetch(`${API_URL}/inventario${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detalle = Array.isArray(json.errors) && json.errors[0]?.message;
      const mensaje =
        res.status === 403 ? 'Solo un administrador puede modificar el inventario' : detalle || json.message;
      return { success: false, message: mensaje || 'No se pudo completar la operación' };
    }
    revalidatePath('/admin/inventario');
    revalidatePath('/admin/inventario/movimientos');
    return { success: true, message: json.message, data: json.data as T };
  } catch (error) {
    console.error('[inventario.actions] Error de conexión:', error);
    return { success: false, message: 'No se pudo conectar con el servidor' };
  }
}

export async function ajustarStockAction(input: IAjusteStockInput) {
  if (!input.motivo?.trim()) return { success: false, message: 'Indica el motivo del ajuste' };
  if (!Number.isInteger(input.cantidad) || input.cantidad < 0) {
    return { success: false, message: 'La cantidad debe ser un número entero' };
  }
  return enviar<IResultadoAjuste>('/ajustes', { ...input, motivo: input.motivo.trim() });
}

export async function recalcularTotalesAction() {
  return enviar<{ revisados: number; corregidos: number }>('/recalcular-totales');
}

// File: frontend/src/modules/roles/actions/roles.actions.ts

'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { RolInput } from '../types/roles.types';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

interface Respuesta {
  success: boolean;
  message: string;
}

async function enviar(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<Respuesta> {
  try {
    const token = (await cookies()).get('ecommerce-token')?.value;
    const res = await fetch(`${API_URL}/roles${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detalle = Array.isArray(json.errors) && json.errors[0]?.message;
      return { success: false, message: detalle || json.message || 'No se pudo completar la operación' };
    }
    revalidatePath('/admin/roles');
    revalidatePath('/admin/users');
    return { success: true, message: json.message || 'Listo' };
  } catch (error) {
    console.error('[roles.actions] Error de conexión:', error);
    return { success: false, message: 'No se pudo conectar con el servidor' };
  }
}

export async function crearRolAction(input: RolInput) {
  return enviar('POST', '', input);
}

export async function actualizarRolAction(id: string, input: RolInput) {
  return enviar('PUT', `/${encodeURIComponent(id)}`, input);
}

export async function eliminarRolAction(id: string) {
  return enviar('DELETE', `/${encodeURIComponent(id)}`);
}

// File: frontend/src/modules/transferencia/actions/importar.actions.ts

'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { ModoImportacion, RecursoImportacion, ResultadoImportacion } from '../types/transferencia.types';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

const RUTAS: Record<RecursoImportacion, { ruta: string; revalidar: string[] }> = {
  productos: { ruta: '/products/v2/importar', revalidar: ['/admin/products', '/admin/inventario'] },
  inventario: { ruta: '/inventario/importar-conteo', revalidar: ['/admin/inventario', '/admin/inventario/movimientos'] },
};

/** Máximo que acepta el backend (2 MB) */
const MAX_BYTES = 2_000_000;

export async function importarCsvAction(
  recurso: RecursoImportacion,
  datos: { csv: string; modo: ModoImportacion; motivo?: string }
): Promise<{ success: boolean; message?: string; data?: ResultadoImportacion }> {
  const config = RUTAS[recurso];
  if (!config) return { success: false, message: 'Importación no válida' };
  if (!datos.csv.trim()) return { success: false, message: 'El archivo está vacío' };
  if (datos.csv.length > MAX_BYTES) return { success: false, message: 'El archivo supera 2 MB' };

  try {
    const token = (await cookies()).get('ecommerce-token')?.value;
    const res = await fetch(`${API_URL}${config.ruta}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(datos),
      cache: 'no-store',
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detalle = Array.isArray(json.errors) && json.errors[0]?.message;
      const mensaje = res.status === 403 ? 'No tienes permiso para esta importación' : detalle || json.message;
      return { success: false, message: mensaje || 'No se pudo procesar el archivo' };
    }
    if (datos.modo === 'aplicar') config.revalidar.forEach((ruta) => revalidatePath(ruta));
    return { success: true, data: json.data as ResultadoImportacion };
  } catch (error) {
    console.error('[importarCsvAction] Error de conexión:', error);
    return { success: false, message: 'No se pudo conectar con el servidor' };
  }
}

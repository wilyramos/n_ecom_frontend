// File: frontend/src/modules/configuracion/actions/configuracion.actions.ts

'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { CambioMetodoPago, LogoPago } from '../types/configuracion.types';

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface IAccionPagosResponse {
  success: boolean;
  message: string;
}

export interface CambiosConfiguracionPagos {
  mpRecargoPorcentaje?: number;
  mercadopagoHabilitado?: boolean;
  metodos?: CambioMetodoPago[];
  /** Reemplaza la lista completa de logos */
  logos?: LogoPago[];
}

export async function actualizarConfiguracionPagosAction(
  cambios: CambiosConfiguracionPagos
): Promise<IAccionPagosResponse> {
  if (
    cambios.mpRecargoPorcentaje !== undefined &&
    (!Number.isFinite(cambios.mpRecargoPorcentaje) || cambios.mpRecargoPorcentaje < 0 || cambios.mpRecargoPorcentaje > 100)
  ) {
    return { success: false, message: 'El porcentaje debe estar entre 0 y 100.' };
  }

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('ecommerce-token')?.value;

    const res = await fetch(`${API_URL}/configuracion/pagos`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(cambios),
      cache: 'no-store',
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detalle = Array.isArray(json.errors) && json.errors[0]?.message;
      return { success: false, message: detalle || json.message || 'No se pudo guardar la configuración.' };
    }

    revalidatePath('/admin/configuracion/pagos');
    revalidatePath('/checkout-v2');
    // La tienda (fichas de producto y tarjetas) también muestra opciones de pago
    revalidatePath('/', 'layout');
    return { success: true, message: 'Configuración guardada.' };
  } catch (error) {
    console.error('[actualizarConfiguracionPagosAction] Error de conexión:', error);
    return { success: false, message: 'No se pudo conectar con el servidor.' };
  }
}

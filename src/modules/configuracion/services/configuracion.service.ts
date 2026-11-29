// File: frontend/src/modules/configuracion/services/configuracion.service.ts

import 'server-only';

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

/** Valor por defecto si el backend no responde (debe coincidir con MP_RECARGO_DEFAULT del backend) */
export const MP_RECARGO_DEFAULT = 12;

export interface ConfiguracionPagos {
  mpRecargoPorcentaje: number;
  /** Interruptor del admin */
  mercadopagoHabilitado: boolean;
  /** Credenciales MP cargadas en el servidor */
  mercadopagoCredenciales: boolean;
  /** true solo si está habilitado y con credenciales: es lo que decide si se muestra en el checkout */
  mercadopagoDisponible: boolean;
}

const CONFIGURACION_POR_DEFECTO: ConfiguracionPagos = {
  mpRecargoPorcentaje: MP_RECARGO_DEFAULT,
  mercadopagoHabilitado: false,
  mercadopagoCredenciales: false,
  mercadopagoDisponible: false,
};

/** Configuración de pagos del panel admin (solo servidor). Si el backend no responde, MP queda oculto. */
export async function obtenerConfiguracionPagos(): Promise<ConfiguracionPagos> {
  try {
    const res = await fetch(`${API_URL}/configuracion/pagos`, { cache: 'no-store' });
    if (!res.ok) return CONFIGURACION_POR_DEFECTO;
    const json = await res.json();
    const data = json?.data ?? {};
    const valor = Number(data.mpRecargoPorcentaje);

    return {
      mpRecargoPorcentaje: Number.isFinite(valor) ? valor : MP_RECARGO_DEFAULT,
      mercadopagoHabilitado: data.mercadopagoHabilitado === true,
      mercadopagoCredenciales: data.mercadopagoCredenciales === true,
      mercadopagoDisponible: data.mercadopagoDisponible === true,
    };
  } catch (error) {
    console.error('[obtenerConfiguracionPagos] Error al consultar configuración:', error);
    return CONFIGURACION_POR_DEFECTO;
  }
}

/** Porcentaje de recargo de Mercado Pago (solo servidor). */
export async function obtenerRecargoMP(): Promise<number> {
  return (await obtenerConfiguracionPagos()).mpRecargoPorcentaje;
}

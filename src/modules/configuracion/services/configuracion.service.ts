// File: frontend/src/modules/configuracion/services/configuracion.service.ts

import 'server-only';
import {
  LOGOS_PAGO_POR_DEFECTO,
  type ClaveMetodoPago,
  type ConfiguracionPagos,
  type LogoPago,
  type MetodoPago,
} from '../types/configuracion.types';

export type { ClaveMetodoPago, ConfiguracionPagos, LogoPago, MetodoPago } from '../types/configuracion.types';

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

/** Valor por defecto si el backend no responde (debe coincidir con MP_RECARGO_DEFAULT del backend) */
export const MP_RECARGO_DEFAULT = 12;

const CLAVES: ClaveMetodoPago[] = ['culqi', 'powerpay', 'efectivo', 'mercadopago'];

/** Mismos valores por defecto que el backend (configuracion.service.ts) */
const METODOS_POR_DEFECTO: Record<ClaveMetodoPago, Pick<MetodoPago, 'nombre' | 'descripcion' | 'orden'>> = {
  culqi: { nombre: 'Tarjetas y billeteras digitales', descripcion: '', orden: 1 },
  powerpay: { nombre: 'Powerpay', descripcion: '3 cuotas sin intereses con cualquier tarjeta de crédito', orden: 2 },
  efectivo: { nombre: 'Efectivo o transferencia', descripcion: 'S/ 100 de descuento por cada equipo iPhone', orden: 3 },
  mercadopago: { nombre: 'Mercado Pago', descripcion: 'Hasta 12 cuotas sin intereses', orden: 4 },
};

/**
 * Lista de métodos a partir de la respuesta. Si el backend todavía no envía "metodos"
 * (versión anterior), se arma con el comportamiento de siempre: Culqi, Powerpay y Efectivo
 * activos y Mercado Pago según su interruptor.
 */
function normalizarMetodos(data: Record<string, unknown>, mercadopagoDisponible: boolean): MetodoPago[] {
  const recibidos = Array.isArray(data.metodos) ? (data.metodos as Partial<MetodoPago>[]) : null;

  return CLAVES.map((clave) => {
    const base = METODOS_POR_DEFECTO[clave];
    const r = recibidos?.find((m) => m.clave === clave);
    if (!recibidos) {
      const disponible = clave === 'mercadopago' ? mercadopagoDisponible : true;
      return { clave, ...base, habilitado: disponible, credenciales: true, disponible };
    }
    return {
      clave,
      nombre: typeof r?.nombre === 'string' && r.nombre ? r.nombre : base.nombre,
      descripcion: typeof r?.descripcion === 'string' ? r.descripcion : base.descripcion,
      orden: Number.isFinite(Number(r?.orden)) ? Number(r?.orden) : base.orden,
      habilitado: r?.habilitado === true,
      credenciales: r?.credenciales === true,
      disponible: r?.disponible === true,
    };
  }).sort((a, b) => a.orden - b.orden);
}

/** Logos válidos de la respuesta; si el backend no los envía (versión anterior), los de siempre */
function normalizarLogos(data: Record<string, unknown>): { logos: LogoPago[]; logosPorDefecto: boolean } {
  if (!Array.isArray(data.logos)) return { logos: LOGOS_PAGO_POR_DEFECTO, logosPorDefecto: true };
  const logos = (data.logos as Partial<LogoPago>[])
    .filter((l) => typeof l?.imagen === 'string' && l.imagen && typeof l.nombre === 'string')
    .map((l) => ({ nombre: l.nombre as string, imagen: l.imagen as string, activo: l.activo !== false }));
  return { logos, logosPorDefecto: data.logosPorDefecto === true };
}

const CONFIGURACION_POR_DEFECTO: ConfiguracionPagos = {
  mpRecargoPorcentaje: MP_RECARGO_DEFAULT,
  mercadopagoHabilitado: false,
  mercadopagoCredenciales: false,
  mercadopagoDisponible: false,
  metodos: normalizarMetodos({}, false),
  logos: LOGOS_PAGO_POR_DEFECTO,
  logosPorDefecto: true,
};

/** Configuración de pagos del panel admin y del checkout (solo servidor). Si el backend no responde, MP queda oculto. */
export async function obtenerConfiguracionPagos(): Promise<ConfiguracionPagos> {
  try {
    const res = await fetch(`${API_URL}/configuracion/pagos`, { cache: 'no-store' });
    if (!res.ok) return CONFIGURACION_POR_DEFECTO;
    const json = await res.json();
    const data = (json?.data ?? {}) as Record<string, unknown>;
    const valor = Number(data.mpRecargoPorcentaje);
    const mercadopagoDisponible = data.mercadopagoDisponible === true;

    return {
      mpRecargoPorcentaje: Number.isFinite(valor) ? valor : MP_RECARGO_DEFAULT,
      mercadopagoHabilitado: data.mercadopagoHabilitado === true,
      mercadopagoCredenciales: data.mercadopagoCredenciales === true,
      mercadopagoDisponible,
      metodos: normalizarMetodos(data, mercadopagoDisponible),
      ...normalizarLogos(data),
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

/** true si el método se ofrece en el checkout */
export const metodoDisponible = (config: ConfiguracionPagos, clave: ClaveMetodoPago) =>
  config.metodos.some((m) => m.clave === clave && m.disponible);

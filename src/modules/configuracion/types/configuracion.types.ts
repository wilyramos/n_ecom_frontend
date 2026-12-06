// File: frontend/src/modules/configuracion/types/configuracion.types.ts
// Reflejo de backend/src/modules/configuracion/configuracion.interfaces.ts

export type ClaveMetodoPago = 'culqi' | 'powerpay' | 'efectivo' | 'mercadopago';

export interface MetodoPago {
  clave: ClaveMetodoPago;
  nombre: string;
  descripcion: string;
  orden: number;
  /** Interruptor del admin */
  habilitado: boolean;
  /** Credenciales de la pasarela cargadas en el servidor */
  credenciales: boolean;
  /** Se ofrece en el checkout: habilitado y con credenciales */
  disponible: boolean;
}

/** Logo de un medio de pago que se muestra en la tienda (footer y ficha de producto) */
export interface LogoPago {
  nombre: string;
  /** URL de Cloudinary o ruta local de /public (ej. /payments/bcp.png) */
  imagen: string;
  activo: boolean;
}

/** Los logos que la tienda mostraba antes de ser configurables (mismos que el backend) */
export const LOGOS_PAGO_POR_DEFECTO: LogoPago[] = [
  { nombre: 'Cuotéalo', imagen: '/payments/cuotealo.webp', activo: true },
  { nombre: 'BCP', imagen: '/payments/bcp.png', activo: true },
  { nombre: 'Interbank', imagen: '/payments/interbank.png', activo: true },
  { nombre: 'Scotiabank', imagen: '/payments/scotiabank.png', activo: true },
  { nombre: 'BBVA', imagen: '/payments/bbva.webp', activo: true },
  { nombre: 'Diners Club', imagen: '/payments/diners.png', activo: true },
];

export interface ConfiguracionPagos {
  mpRecargoPorcentaje: number;
  /** Interruptor del admin */
  mercadopagoHabilitado: boolean;
  /** Credenciales MP cargadas en el servidor */
  mercadopagoCredenciales: boolean;
  /** true solo si está habilitado y con credenciales: es lo que decide si se muestra en el checkout */
  mercadopagoDisponible: boolean;
  /** Métodos de pago ordenados */
  metodos: MetodoPago[];
  /** Logos de medios de pago en orden (incluye inactivos) */
  logos: LogoPago[];
  /** true si son los logos de fábrica (el admin aún no los editó) */
  logosPorDefecto: boolean;
}

export interface CambioMetodoPago {
  clave: ClaveMetodoPago;
  habilitado?: boolean;
  nombre?: string;
  descripcion?: string;
  orden?: number;
}

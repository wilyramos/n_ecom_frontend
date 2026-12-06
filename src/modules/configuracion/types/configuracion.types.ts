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
}

export interface CambioMetodoPago {
  clave: ClaveMetodoPago;
  habilitado?: boolean;
  nombre?: string;
  descripcion?: string;
  orden?: number;
}

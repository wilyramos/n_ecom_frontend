// File: frontend/src/modules/transferencia/types/transferencia.types.ts
// Reflejo de backend/src/utils/importacion.ts

export type RecursoImportacion = 'productos' | 'inventario';
export type RecursoExportacion = 'productos' | 'inventario' | 'kardex' | 'pedidos';
export type ModoImportacion = 'previsualizar' | 'aplicar';
export type EstadoFila = 'cambia' | 'sin_cambios' | 'error' | 'aplicado' | 'fallo';

export interface CambioCampo {
  campo: string;
  antes: string | number | boolean | null;
  despues: string | number | boolean | null;
}

export interface FilaImportacion {
  fila: number;
  descripcion: string;
  estado: EstadoFila;
  cambios: CambioCampo[];
  mensaje?: string;
}

export interface ResultadoImportacion {
  modo: ModoImportacion;
  totalFilas: number;
  conCambios: number;
  sinCambios: number;
  errores: number;
  aplicados: number;
  fallos: number;
  filas: FilaImportacion[];
}

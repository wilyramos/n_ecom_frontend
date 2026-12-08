// File: frontend/src/modules/inventario/types/inventario.types.ts
// Reflejo de backend/src/modules/inventory/inventory.interfaces.ts

import type { Pagination } from '@/src/schemas/pagination.schema';

export type EstadoStock = 'agotado' | 'bajo' | 'disponible';
export type OrdenStock = 'stock_asc' | 'stock_desc' | 'nombre' | 'valor_desc';
export type TipoAjuste = 'entrada' | 'salida' | 'conteo';

export type TipoMovimiento =
  | 'stock_inicial'
  | 'venta_online'
  | 'cancelacion_online'
  | 'devolucion_online'
  | 'venta_pos'
  | 'devolucion_pos'
  | 'compra'
  | 'ajuste_entrada'
  | 'ajuste_salida'
  | 'ajuste_conteo'
  | 'edicion_producto';

export const TIPOS_MOVIMIENTO: Record<TipoMovimiento, string> = {
  stock_inicial: 'Stock inicial',
  venta_online: 'Venta online',
  cancelacion_online: 'Cancelación online',
  devolucion_online: 'Devolución online',
  venta_pos: 'Venta en tienda',
  devolucion_pos: 'Devolución en tienda',
  compra: 'Compra',
  ajuste_entrada: 'Ajuste: entrada',
  ajuste_salida: 'Ajuste: salida',
  ajuste_conteo: 'Ajuste: conteo',
  edicion_producto: 'Edición de producto',
};

export interface IFiltrosStock {
  page: number;
  limit: number;
  search: string;
  categoria: string;
  estado: EstadoStock | '';
  umbral: number;
  orden: OrdenStock;
  inactivos: boolean;
}

export interface IFilaStock {
  productoId: string;
  varianteId: string | null;
  nombre: string;
  varianteNombre: string | null;
  sku: string | null;
  imagen: string | null;
  categoria: string | null;
  isActive: boolean;
  stock: number;
  precio: number;
  costo: number;
  estado: EstadoStock;
}

export interface IResumenStock {
  totalSkus: number;
  agotados: number;
  bajos: number;
  unidades: number;
  valorCosto: number;
  valorVenta: number;
}

export interface IRespuestaStock {
  data: IFilaStock[];
  pagination: Pagination;
  resumen: IResumenStock;
  umbral: number;
}

export interface IFiltrosMovimientos {
  page: number;
  limit: number;
  search: string;
  tipo: TipoMovimiento | '';
  productoId: string;
  varianteId: string;
  dateFrom: string;
  dateTo: string;
}

export interface IMovimiento {
  _id: string;
  tipo: TipoMovimiento;
  producto: string;
  variante?: string;
  productoNombre: string;
  varianteNombre?: string;
  sku?: string;
  cantidad: number;
  stockResultante?: number;
  referencia?: { modelo: 'Pedido' | 'Sale' | 'Purchase'; id: string; codigo?: string };
  motivo?: string;
  usuario?: { _id: string; nombre: string; apellidos?: string } | null;
  createdAt: string;
}

export interface IRespuestaMovimientos {
  data: IMovimiento[];
  pagination: Pagination;
}

export interface IAjusteStockInput {
  productoId: string;
  varianteId?: string;
  tipo: TipoAjuste;
  cantidad: number;
  motivo: string;
}

export interface IResultadoAjuste {
  productoId: string;
  varianteId?: string;
  stockAnterior: number;
  stockActual: number;
  cantidad: number;
}

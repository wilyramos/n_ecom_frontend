// File: frontend/src/modules/checkout/types/pedido.types.ts

export type TipoDocumento = 'DNI' | 'CE' | 'RUC' | 'PASAPORTE';
export type TipoComprobante = 'boleta' | 'factura';
export type MetodoEntrega = 'shipping' | 'pickup';

export type EstadoPedido =
  | 'awaiting_payment'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'canceled'
  | 'paid_but_out_of_stock';

export type EstadoPago = 'pending' | 'approved' | 'rejected' | 'refunded';

export interface IPerfilCliente {
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
}

export interface IInfoReceptor {
  nombre: string;
  apellidos: string;
  telefono: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
}

export interface IDireccionEnvio {
  departamento: string;
  provincia: string;
  distrito: string;
  direccion: string;
  numero?: string;
  pisoDpto?: string;
  referencia?: string;
}

export interface IInfoFacturacion {
  type: TipoComprobante;
  documentNumber: string;
  businessName?: string;
  address?: string;
}

export interface IItemPedido {
  productId: string;
  variantId?: string;
  variantAttributes?: Record<string, string>;
  quantity: number;
  price: number;
  nombre: string;
  imagen?: string;
}

export interface IPaymentDetails {
  brand?: string;
  lastFour?: string;
  cardType?: string;
  issuerName?: string;
  installments?: number;
  paymentMethod?: string;
}

export interface IInfoPago {
  provider: 'mercadopago' | 'culqi' | 'powerpay' | 'transferencia' | string;
  method?: string;
  gatewayOrderId?: string;
  transactionId?: string;
  paymentCode?: string;
  status: EstadoPago;
  paidAt?: string;
  details?: IPaymentDetails;
  gatewayData?: Record<string, unknown>;
}

// NUEVO: Interfaz para el historial de estados
export interface IHistorialEstado {
  status: string;
  changedAt: string;
  changedBy?: { _id: string; nombre: string; apellidos?: string }; // <-- Agregado para tipar la respuesta
}

export interface ICuponPedido {
  codigo: string;
  tipo: string;
  valor: number;
  descuento: number;
}

export type MedioReembolso = 'pasarela' | 'transferencia' | 'efectivo' | 'yape_plin' | 'otro';

export const MEDIOS_REEMBOLSO: Record<MedioReembolso, string> = {
  pasarela: 'Por la pasarela (misma tarjeta)',
  transferencia: 'Transferencia bancaria',
  efectivo: 'Efectivo',
  yape_plin: 'Yape / Plin',
  otro: 'Otro',
};

export interface IItemDevolucion {
  /** Posición del ítem en pedido.items */
  indice: number;
  nombre: string;
  quantity: number;
  reponerStock?: boolean;
}

export interface IDevolucion {
  _id?: string;
  items: IItemDevolucion[];
  motivo?: string;
  reembolso?: {
    monto: number;
    medio: MedioReembolso;
    fecha: string;
    referencia?: string;
  };
  registradoPor?: { _id: string; nombre?: string; apellidos?: string } | string;
  createdAt: string;
}

export interface IPedido {
  _id: string;
  codigoPedido?: string;
  orderNumber: string;
  user?: string;
  customerProfile: IPerfilCliente;
  receiverInfo?: IInfoReceptor;
  deliveryMethod: MetodoEntrega;
  deliveryNotes?: string;
  invoiceInfo?: IInfoFacturacion;
  items: IItemPedido[];
  subtotal: number;
  igv: number;
  shippingCost: number;
  recargoFinanciero: number;
  descuentoEfectivo?: number;
  descuentoCupon?: number;
  /** Snapshot del cupón aplicado al momento de la compra */
  cupon?: ICuponPedido;
  totalPrice: number;
  currency: string;
  status: EstadoPedido;
  statusHistory?: IHistorialEstado[]; // NUEVO: Agregado a la interfaz principal
  /** Devoluciones registradas desde el panel */
  devoluciones?: IDevolucion[];
  shippingAddress: IDireccionEnvio;
  payment: IInfoPago;
  createdAt: string;
  updatedAt: string;
}

export interface ICrearPedidoResponse {
  success: boolean;
  message?: string;
  data?: {
    pedido: IPedido;
    initPoint?: string | null;
    culqiOrderId?: string | null;
  };
}
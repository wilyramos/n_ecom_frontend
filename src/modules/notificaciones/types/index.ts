export type TipoNotificacion = "pedido" | "pedido_sin_stock" | "reclamo" | "stock_agotado" | "stock_bajo";

export interface Notificacion {
    id: string;
    tipo: TipoNotificacion;
    prioridad: "alta" | "normal";
    titulo: string;
    mensaje: string;
    /** ISO */
    fecha: string;
    href: string;
}

export interface RespuestaNotificaciones {
    items: Notificacion[];
    resumen: {
        pedidosPorPreparar: number;
        pedidosSinStock: number;
        reclamosPendientes: number;
        stockAgotado: number;
        stockBajo: number;
    };
}

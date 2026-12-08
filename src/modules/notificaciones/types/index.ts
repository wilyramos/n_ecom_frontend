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
        /** false si el usuario no puede ver el inventario. Opcional: backends anteriores no lo envían */
        incluyeStock?: boolean;
        /** ISO del pedido por preparar más antiguo */
        pedidoMasAntiguo?: string | null;
        /** ISO del reclamo pendiente más antiguo */
        reclamoMasAntiguo?: string | null;
    };
}

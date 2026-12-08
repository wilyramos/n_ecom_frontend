// Reflejo de backend/src/modules/correos

export interface ContenidoCorreo {
    nombre: string;
    asunto: string;
    preheader?: string;
    etiqueta?: string;
    titulo: string;
    imagenUrl?: string;
    mensaje?: string;
    /** IDs de productos, en el orden en que se muestran */
    productos: string[];
    cupon?: { codigo: string; texto?: string };
    boton?: { texto: string; url: string };
}

export interface Correo extends ContenidoCorreo {
    _id: string;
    estado: "borrador" | "enviado";
    ultimaPruebaAt?: string;
    createdAt: string;
    updatedAt: string;
}

export type CorreoResumen = Pick<Correo, "_id" | "nombre" | "asunto" | "estado" | "ultimaPruebaAt" | "updatedAt" | "createdAt">;

/** Datos para mostrar un producto elegido en el editor */
export interface ProductoElegido {
    _id: string;
    nombre: string;
    precio?: number;
    imagen?: string;
}

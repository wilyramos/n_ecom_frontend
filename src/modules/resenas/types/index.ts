// Reflejo de backend/src/modules/resenas

export interface Resena {
    _id: string;
    autor: string;
    texto: string;
    estrellas: number;
    /** ISO */
    fecha: string;
    foto?: string;
    respuesta?: string;
    visible: boolean;
    orden: number;
    origen: "google" | "manual";
}

/** Lo que recibe la portada */
export type ResenaPublica = Pick<Resena, "_id" | "autor" | "texto" | "estrellas" | "fecha" | "foto" | "respuesta">;

export type OrdenResenas = "recientes" | "antiguas" | "estrellas_desc" | "estrellas_asc" | "portada";

export interface FiltrosResenas {
    page: number;
    limit: number;
    q?: string;
    estrellas?: number;
    visible?: "true" | "false";
    conTexto?: "true" | "false";
    orden: OrdenResenas;
}

export interface RespuestaResenasAdmin {
    data: Resena[];
    pagination: { total: number; page: number; limit: number; totalPages: number };
    resumen: { total: number; visibles: number; promedio: number };
}

export interface ResenaParaImportar {
    autor: string;
    texto: string;
    estrellas: number;
    fecha?: string;
    foto?: string;
    respuesta?: string;
    visible?: boolean;
}

// File: frontend/src/modules/section/section.schema.ts

import { z } from "zod";
import { paginatedResponseSchema } from "./pagination.schema";

// ============================================================================
// ── ENUMS DE CONTROL (Espejo del Backend)
// ============================================================================

export const SectionTypeEnum = z.enum([
    'featured_collections',
    'product_grid',
    'rich_text',
    'image_gallery'
]);
export type SectionType = z.infer<typeof SectionTypeEnum>;

// ============================================================================
// ── SUB-SCHEMAS DE SOPORTE
// ============================================================================

/** Límite de bloques por sección (igual que el backend) */
export const MAX_BLOQUES_SECCION = 12;

/** Opción de un ajuste: valor vacío ("") = usar el valor por defecto */
const opcion = <T extends [string, ...string[]]>(valores: T) =>
    z.union([z.enum(valores), z.literal("")]).optional().nullable();

export const PROPORCIONES = ["27/9", "21/9", "16/9", "4/3", "1/1", "3/4"] as const;

export const SectionSettingsSchema = z.object({
    bodyText: z.string().optional(),
    // max 8 por compatibilidad con secciones ya guardadas; el admin ofrece 1–6
    gridColumns: z.coerce.number().int().min(1).max(8).default(4),
    showTitle: z.boolean().default(true),
    subtitulo: z.string().trim().max(200).optional().nullable(),
    verTodoTexto: z.string().trim().max(40).optional().nullable(),
    verTodoUrl: z.string().trim().max(500).optional().nullable(),
    columnasMovil: z.union([z.literal(1), z.literal(2), z.literal("")]).optional().nullable(),
    modoMovil: opcion(["grilla", "carrusel"]),
    proporcion: opcion([...PROPORCIONES]),
    ajusteImagen: opcion(["auto", "cubrir", "contener"]),
    textoPosicion: opcion(["abajo", "centro", "oculto"]),
    espaciado: opcion(["compacto", "normal", "amplio"]),
    fondo: opcion(["ninguno", "gris", "oscuro"]),
    ancho: opcion(["contenido", "completo"]),
    alineacion: opcion(["izquierda", "centro"]),
});
export type SectionSettings = z.infer<typeof SectionSettingsSchema>;

export const ProductRefSchema = z.object({
    _id:      z.string(),
    nombre:   z.string().trim().optional().or(z.null()),
    precio:   z.number().min(0).optional().or(z.null()),
    imagenes: z.array(z.string()).optional().default([]),
    slug:     z.string().trim().optional().or(z.null()),
    stock:    z.number().int().optional().or(z.null()),
});
export type ProductRef = z.infer<typeof ProductRefSchema>;

export const SectionBlockSchema = z.object({
    _id:       z.string().optional(),
    title:     z.string().trim().optional().or(z.literal('')),
    subtitle:  z.string().trim().optional().or(z.literal('')),
    imageUrl:  z.string().optional().or(z.literal('')),
    imagenMovil: z.string().optional().nullable().or(z.literal('')),
    linkTo:    z.string().trim().optional().or(z.literal('')),
    botonTexto: z.string().trim().max(40).optional().nullable().or(z.literal('')),
    productId: z.union([
        z.string(),
        ProductRefSchema,
        z.literal(''),
        z.null()
    ]).optional().nullable()
});
export type SectionBlock = z.infer<typeof SectionBlockSchema>;

export const SectionFiltersSchema = z.object({
    type:     SectionTypeEnum.optional(),
    isActive: z.boolean().optional(),
    page:     z.coerce.number().int().positive().default(1),
    limit:    z.coerce.number().int().positive().default(10)
});
export type SectionFilters = z.infer<typeof SectionFiltersSchema>;

// ============================================================================
// ── 1. DTO PARA CREAR / ACTUALIZAR SECCIÓN (REQUEST → Backend)
// ============================================================================

export const CreateSectionDTOSchema = z.object({
    title:    z.string().trim().min(2, 'El título es obligatorio para uso interno (mín. 2 caracteres)'),
    type:     SectionTypeEnum,
    order:    z.coerce.number().int().nonnegative('El orden debe ser 0 o mayor').default(0),
    isActive: z.boolean().default(true),
    settings: SectionSettingsSchema,
    blocks:   z.array(SectionBlockSchema)
        .default([])
        .refine((val) => val.length <= MAX_BLOQUES_SECCION, {
            message: `La sección no puede contener más de ${MAX_BLOQUES_SECCION} bloques de contenido.`
        })
});
export type CreateSectionDTO = z.infer<typeof CreateSectionDTOSchema>;

// ============================================================================
// ── 2. SECCIÓN COMPLETA (Estructura de la Entidad Base)
// ============================================================================

export const SectionResponseSchema = z.object({
    _id:       z.string(),
    title:     z.string().trim(),
    slug:      z.string().trim(),
    type:      SectionTypeEnum,
    order:     z.number().int().default(0),
    isActive:  z.boolean().default(true),
    settings:  SectionSettingsSchema.default({}),
    blocks:    z.array(SectionBlockSchema).default([]),
    createdAt: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date()).optional(),
    updatedAt: z.preprocess((val) => (typeof val === "string" ? new Date(val) : val), z.date()).optional()
});
export type SectionResponse = z.infer<typeof SectionResponseSchema>;

export const SectionSingleResponseSchema = SectionResponseSchema;
export type SectionSingleResponse = z.infer<typeof SectionSingleResponseSchema>;

export const SectionListResponseSchema = z.array(SectionResponseSchema);
export type SectionListResponse = z.infer<typeof SectionListResponseSchema>;

export const SectionPaginatedApiResponseSchema = paginatedResponseSchema(SectionResponseSchema).extend({
    ok: z.boolean(),
});
export type SectionPaginatedApiResponse = z.infer<typeof SectionPaginatedApiResponseSchema>;

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
    featured_collections: 'Grilla de Colecciones / Imágenes',
    product_grid:         'Cuadrícula de Productos',
    rich_text:            'Contenido de Texto Enriquecido',
    image_gallery:        'Galería de Imágenes (Ubicación)',
};

export const SECTION_TYPE_COLORS: Record<SectionType, string> = {
    featured_collections: 'indigo',
    product_grid:         'emerald',
    rich_text:            'amber',
    image_gallery:        'sky',
};
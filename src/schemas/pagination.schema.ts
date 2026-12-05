// File: frontend/src/schemas/pagination.schema.ts

import { z } from "zod";

/**
 * Formato estándar de paginación de la API (backend: src/utils/pagination.ts).
 * Es el mismo que consume AdminTablePagination.
 */
export const PaginationSchema = z.object({
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
});

export type Pagination = z.infer<typeof PaginationSchema>;

/** Respuesta paginada estándar: { data, pagination } */
export const paginatedResponseSchema = <T extends z.ZodTypeAny>(item: T) =>
    z.object({
        data: z.array(item),
        pagination: PaginationSchema,
    });

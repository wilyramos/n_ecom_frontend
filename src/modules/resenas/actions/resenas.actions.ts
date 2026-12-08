"use server";

// File: frontend/src/modules/resenas/actions/resenas.actions.ts

import { revalidatePath, revalidateTag } from "next/cache";
import { apiServerClient } from "@/src/infrastructure/api/api-server-client";
import type { Resena, ResenaParaImportar } from "../types";

type Resultado<T = undefined> = { success: boolean; message?: string; data?: T };

const refrescar = () => {
    revalidatePath("/admin/resenas");
    revalidateTag("resenas"); // portada
};

const mensaje = (e: unknown, porDefecto: string) => (e instanceof Error && e.message ? e.message : porDefecto);

export async function importarResenasAction(
    resenas: ResenaParaImportar[],
    origen: "google" | "manual" = "google"
): Promise<Resultado<{ creadas: number; omitidas: number }>> {
    try {
        const res = await apiServerClient<{ message: string; data: { creadas: number; omitidas: number } }>(
            "/resenas/importar",
            { method: "POST", body: JSON.stringify({ resenas, origen }) }
        );
        refrescar();
        return { success: true, message: res.message, data: res.data };
    } catch (e) {
        return { success: false, message: mensaje(e, "No se pudieron importar los comentarios.") };
    }
}

export async function actualizarResenaAction(
    id: string,
    cambios: Partial<Pick<Resena, "autor" | "texto" | "estrellas" | "visible" | "foto" | "respuesta">> & { fecha?: string }
): Promise<Resultado<Resena>> {
    try {
        const res = await apiServerClient<{ data: Resena }>(`/resenas/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: JSON.stringify(cambios),
        });
        refrescar();
        return { success: true, data: res.data };
    } catch (e) {
        return { success: false, message: mensaje(e, "No se pudo guardar el comentario.") };
    }
}

export async function ordenarResenasAction(ids: string[]): Promise<Resultado> {
    try {
        await apiServerClient("/resenas/orden", { method: "PUT", body: JSON.stringify({ ids }) });
        refrescar();
        return { success: true };
    } catch (e) {
        return { success: false, message: mensaje(e, "No se pudo guardar el orden.") };
    }
}

export async function eliminarResenaAction(id: string): Promise<Resultado> {
    try {
        await apiServerClient(`/resenas/${encodeURIComponent(id)}`, { method: "DELETE" });
        refrescar();
        return { success: true, message: "Comentario eliminado." };
    } catch (e) {
        return { success: false, message: mensaje(e, "No se pudo eliminar el comentario.") };
    }
}

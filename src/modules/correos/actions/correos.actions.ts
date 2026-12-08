"use server";

// File: frontend/src/modules/correos/actions/correos.actions.ts

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type { ContenidoCorreo, Correo } from "../types";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

type Resultado<T = undefined> = { success: boolean; message?: string; data?: T };

/** Llama al API con el token del admin y devuelve el primer mensaje de error legible */
async function llamar<T>(ruta: string, init: RequestInit): Promise<Resultado<T>> {
    try {
        const token = (await cookies()).get("ecommerce-token")?.value;
        if (!token) return { success: false, message: "Tu sesión expiró. Vuelve a iniciar sesión." };
        const res = await fetch(`${API_URL}${ruta}`, {
            ...init,
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            const detalle = Array.isArray(json.errors) && json.errors[0]?.message;
            return { success: false, message: detalle || json.message || "No se pudo completar la acción." };
        }
        return { success: true, message: json.message, data: json.data as T };
    } catch {
        return { success: false, message: "No se pudo conectar con el servidor." };
    }
}

/** Quita lo vacío para que el API no lo tome como un valor */
function limpiar(c: ContenidoCorreo): ContenidoCorreo {
    return {
        ...c,
        preheader: c.preheader?.trim() || undefined,
        etiqueta: c.etiqueta?.trim() || undefined,
        imagenUrl: c.imagenUrl?.trim() || undefined,
        mensaje: c.mensaje?.trim() || undefined,
        cupon: c.cupon?.codigo?.trim() ? { codigo: c.cupon.codigo.trim(), texto: c.cupon.texto?.trim() || undefined } : undefined,
        boton: c.boton?.texto?.trim() && c.boton?.url?.trim() ? { texto: c.boton.texto.trim(), url: c.boton.url.trim() } : undefined,
    };
}

export async function vistaPreviaCorreoAction(contenido: ContenidoCorreo): Promise<Resultado<{ html: string }>> {
    return llamar("/correos/vista-previa", { method: "POST", body: JSON.stringify(limpiar(contenido)) });
}

export async function guardarCorreoAction(id: string | null, contenido: ContenidoCorreo): Promise<Resultado<Correo>> {
    const res = await llamar<Correo>(id ? `/correos/${encodeURIComponent(id)}` : "/correos", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(limpiar(contenido)),
    });
    if (res.success) revalidatePath("/admin/correos");
    return res;
}

export async function enviarPruebaCorreoAction(id: string | null, contenido: ContenidoCorreo): Promise<Resultado> {
    const query = id ? `?id=${encodeURIComponent(id)}` : "";
    return llamar<undefined>(`/correos/prueba${query}`, { method: "POST", body: JSON.stringify(limpiar(contenido)) });
}

export async function eliminarCorreoAction(id: string): Promise<Resultado> {
    const res = await llamar<undefined>(`/correos/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.success) revalidatePath("/admin/correos");
    return res;
}

// File: frontend/src/modules/correos/services/correos.service.ts
import "server-only";

import { apiServerClient } from "@/src/infrastructure/api/api-server-client";
import type { Correo, CorreoResumen, ProductoElegido } from "../types";

export async function obtenerCorreos(): Promise<CorreoResumen[]> {
    const res = await apiServerClient<{ data: CorreoResumen[] }>("/correos", { cache: "no-store" });
    return res.data;
}

export async function obtenerCorreo(id: string): Promise<Correo | null> {
    try {
        const res = await apiServerClient<{ data: Correo }>(`/correos/${encodeURIComponent(id)}`, { cache: "no-store" });
        return res.data;
    } catch {
        return null;
    }
}

/** Nombre, precio e imagen de los productos ya elegidos (para mostrarlos en el editor) */
export async function obtenerProductosElegidos(ids: string[]): Promise<ProductoElegido[]> {
    if (ids.length === 0) return [];
    const API_URL = process.env.API_URL || "http://localhost:4000/api";
    const resultados = await Promise.all(
        ids.map(async (id) => {
            try {
                const res = await fetch(`${API_URL}/products/${encodeURIComponent(id)}`, { cache: "no-store" });
                if (!res.ok) return null;
                const json = await res.json();
                const p = json?.data ?? json;
                if (!p?._id) return null;
                return {
                    _id: p._id,
                    nombre: p.nombre,
                    precio: typeof p.precio === "number" ? p.precio : undefined,
                    imagen: p.imagenes?.[0],
                } as ProductoElegido;
            } catch {
                return null;
            }
        })
    );
    return resultados.filter((p): p is ProductoElegido => p !== null);
}

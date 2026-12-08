// File: frontend/src/modules/resenas/services/resenas.service.ts
import "server-only";

import { apiServerClient } from "@/src/infrastructure/api/api-server-client";
import type { FiltrosResenas, Resena, ResenaPublica, RespuestaResenasAdmin } from "../types";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

/** Portada: comentarios visibles en su orden. null si la API no responde. */
export async function obtenerResenasPublicas(): Promise<ResenaPublica[] | null> {
    try {
        const res = await fetch(`${API_URL}/resenas`, { next: { revalidate: 300, tags: ["resenas"] } });
        if (!res.ok) return null;
        const json = await res.json();
        return Array.isArray(json.data) ? (json.data as ResenaPublica[]) : null;
    } catch {
        return null;
    }
}

export async function obtenerResenasAdmin(filtros: FiltrosResenas): Promise<RespuestaResenasAdmin> {
    const params = new URLSearchParams();
    Object.entries(filtros).forEach(([k, v]) => {
        if (v !== undefined && v !== "") params.set(k, String(v));
    });
    const res = await apiServerClient<{ success: boolean } & RespuestaResenasAdmin>(
        `/resenas/admin?${params.toString()}`,
        { cache: "no-store" }
    );
    return { data: res.data, pagination: res.pagination, resumen: res.resumen };
}

export async function obtenerVisiblesAdmin(): Promise<Resena[]> {
    const res = await apiServerClient<{ success: boolean; data: Resena[] }>("/resenas/admin/visibles", {
        cache: "no-store",
    });
    return res.data;
}

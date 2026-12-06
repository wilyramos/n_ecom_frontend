"use server";

import { apiServerClient } from "@/src/infrastructure/api/api-server-client";
import type { RespuestaNotificaciones } from "../types";

/** Notificaciones del panel admin (pedidos por preparar, reclamos, stock). */
export async function obtenerNotificaciones(): Promise<RespuestaNotificaciones | null> {
    try {
        const res = await apiServerClient<{ success: boolean; data: RespuestaNotificaciones }>(
            "/notificaciones",
            { cache: "no-store" }
        );
        return res.data;
    } catch {
        return null;
    }
}

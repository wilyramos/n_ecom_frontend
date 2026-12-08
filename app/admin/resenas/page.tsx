// File: frontend/app/admin/resenas/page.tsx

import { verifySession } from "@/src/auth/dal";
import { getMisPermisos } from "@/src/modules/roles/services/roles.service";
import SinPermiso from "@/src/modules/roles/components/SinPermiso";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import AdminResenasClient from "@/src/modules/resenas/components/AdminResenasClient";
import { obtenerResenasAdmin, obtenerVisiblesAdmin } from "@/src/modules/resenas/services/resenas.service";
import type { FiltrosResenas, OrdenResenas } from "@/src/modules/resenas/types";

export const metadata = { title: "Comentarios de Google - Panel de Administración" };

const ORDENES: OrdenResenas[] = ["recientes", "antiguas", "estrellas_desc", "estrellas_asc"];

interface PageProps {
    searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminResenasPage({ searchParams }: PageProps) {
    await verifySession();
    const permisos = await getMisPermisos();
    if (!permisos.includes("resenas.gestionar")) return <SinPermiso seccion="comentarios de Google" />;

    const q = await searchParams;
    const estrellas = Number(q.estrellas);
    const filtros: FiltrosResenas = {
        page: Math.max(1, Number(q.page) || 1),
        limit: 20,
        q: q.q?.trim() || undefined,
        estrellas: Number.isInteger(estrellas) && estrellas >= 1 && estrellas <= 5 ? estrellas : undefined,
        visible: q.visible === "true" || q.visible === "false" ? q.visible : undefined,
        conTexto: q.conTexto === "true" || q.conTexto === "false" ? q.conTexto : undefined,
        orden: ORDENES.includes(q.orden as OrdenResenas) ? (q.orden as OrdenResenas) : "recientes",
    };

    const [respuesta, visibles] = await Promise.all([obtenerResenasAdmin(filtros), obtenerVisiblesAdmin()]);

    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <AdminResenasClient respuesta={respuesta} visibles={visibles} filtros={filtros} />
        </AdminPageContainer>
    );
}

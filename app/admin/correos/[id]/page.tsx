// File: frontend/app/admin/correos/[id]/page.tsx

import { notFound } from "next/navigation";
import { verifySession } from "@/src/auth/dal";
import { getMisPermisos } from "@/src/modules/roles/services/roles.service";
import SinPermiso from "@/src/modules/roles/components/SinPermiso";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import EditorCorreo from "@/src/modules/correos/components/EditorCorreo";
import { obtenerCorreo, obtenerProductosElegidos } from "@/src/modules/correos/services/correos.service";

export const metadata = { title: "Editar correo - Panel de Administración" };

export default async function EditarCorreoPage({ params }: { params: Promise<{ id: string }> }) {
    await verifySession();
    if (!(await getMisPermisos()).includes("correos.gestionar")) return <SinPermiso seccion="correos" />;
    const { id } = await params;
    if (!/^[0-9a-fA-F]{24}$/.test(id)) notFound();
    const correo = await obtenerCorreo(id);
    if (!correo) notFound();
    const productos = await obtenerProductosElegidos(correo.productos ?? []);
    return (
        <AdminPageContainer maxWidth="full" padding="default" spacing="compact">
            <EditorCorreo key={correo._id} correo={correo} productosIniciales={productos} />
        </AdminPageContainer>
    );
}

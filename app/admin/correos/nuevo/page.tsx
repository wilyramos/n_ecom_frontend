// File: frontend/app/admin/correos/nuevo/page.tsx

import { verifySession } from "@/src/auth/dal";
import { getMisPermisos } from "@/src/modules/roles/services/roles.service";
import SinPermiso from "@/src/modules/roles/components/SinPermiso";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import EditorCorreo from "@/src/modules/correos/components/EditorCorreo";

export const metadata = { title: "Nuevo correo - Panel de Administración" };

export default async function NuevoCorreoPage() {
    await verifySession();
    if (!(await getMisPermisos()).includes("correos.gestionar")) return <SinPermiso seccion="correos" />;
    return (
        <AdminPageContainer maxWidth="full" padding="default" spacing="compact">
            <EditorCorreo />
        </AdminPageContainer>
    );
}

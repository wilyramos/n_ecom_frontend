// File: frontend/app/admin/correos/page.tsx

import { verifySession } from "@/src/auth/dal";
import { getMisPermisos } from "@/src/modules/roles/services/roles.service";
import SinPermiso from "@/src/modules/roles/components/SinPermiso";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import ListaCorreos from "@/src/modules/correos/components/ListaCorreos";
import { obtenerCorreos } from "@/src/modules/correos/services/correos.service";

export const metadata = { title: "Correos - Panel de Administración" };

export default async function CorreosPage() {
    await verifySession();
    if (!(await getMisPermisos()).includes("correos.gestionar")) return <SinPermiso seccion="correos" />;
    const correos = await obtenerCorreos();
    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <ListaCorreos correos={correos} />
        </AdminPageContainer>
    );
}

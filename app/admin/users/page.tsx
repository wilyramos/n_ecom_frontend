// File: frontend/app/admin/users/page.tsx

import { UsersApiService } from "@/src/services/user-service";
import AdminUsersClient, { AdminUsersFilters } from "@/components/admin/users/AdminUsersClient";
import { verifySession } from "@/src/auth/dal";
import { getMisPermisos, getRolesPersonalizados } from "@/src/modules/roles/services/roles.service";

export const metadata = { title: "Equipo - Panel de Administración" };

interface SearchParams {
    page?: string;
    limit?: string;
    nombre?: string;
    email?: string;
    telefono?: string;
    numeroDocumento?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function UsersPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const currentFilters: AdminUsersFilters = {
        page: Math.max(1, Number(params.page) || 1),
        limit: Math.max(1, Number(params.limit) || 10),
        nombre: params.nombre?.trim() || "",
        email: params.email?.trim() || "",
        telefono: params.telefono?.trim() || "",
        numeroDocumento: params.numeroDocumento?.trim() || "",
    };

    const [{ user }, permisos] = await Promise.all([verifySession(), getMisPermisos()]);
    const puedeGestionar = permisos.includes("usuarios.gestionar");
    const rolesPersonalizados = puedeGestionar ? await getRolesPersonalizados() : [];

    const { data: users, pagination } = await UsersApiService.getAll({
        tipo: "equipo",
        page: currentFilters.page,
        limit: currentFilters.limit,
        nombre: currentFilters.nombre || undefined,
        email: currentFilters.email || undefined,
        telefono: currentFilters.telefono || undefined,
        numeroDocumento: currentFilters.numeroDocumento || undefined,
    });

    return (
        <AdminUsersClient
            users={users}
            pagination={pagination}
            currentFilters={currentFilters}
            rolesPersonalizados={rolesPersonalizados.map((r) => ({ _id: r._id, nombre: r.nombre, rolBase: r.rolBase }))}
            puedeGestionar={puedeGestionar}
            miId={user._id ?? ""}
        />
    );
}

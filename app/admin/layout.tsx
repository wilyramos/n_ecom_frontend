import { verifySession } from '@/src/auth/dal';
import { redirect } from 'next/navigation';
import ToastNotification from "@/components/ui/ToastNotification";
import ScrollToTop from "@/components/navigation/ScrollToTop";
import { AdminShell } from "@/src/components/admin/layout/admin-shell";
import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/site";
import { getMisPermisos } from "@/src/modules/roles/services/roles.service";
import { PermisosProvider } from "@/src/modules/roles/components/PermisosProvider";

// Área privada: nunca debe indexarse (robots.txt solo impide rastreo, no indexación).
export const metadata: Metadata = {
  robots: NOINDEX_ROBOTS,
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await verifySession();
  if (user.rol !== 'administrador') redirect("/profile");
  const permisos = await getMisPermisos();

  return (
    <div className="font-[family-name:var(--font-inter)]">
      <ScrollToTop />
      <PermisosProvider permisos={permisos}>
        <AdminShell user={user}>
          {children}
        </AdminShell>
      </PermisosProvider>
      <ToastNotification />
    </div>
  );
}
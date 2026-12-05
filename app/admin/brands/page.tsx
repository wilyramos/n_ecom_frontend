// File: frontend/app/admin/brands/page.tsx
import { Plus } from "lucide-react";
import { getBrands } from "@/src/services/brands";
import BrandTable from "@/components/admin/brands/BrandTable";
import NewBrandDialog from "@/components/admin/brands/NewBrandDialog";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import { AdminActionBar } from "@/src/components/admin/layout/admin-action-bar";
import { AdminButton } from "@/src/components/admin/layout/admin-button";

export default async function BrandsPage() {
    const brands = await getBrands();

    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <AdminActionBar
                leftContent={
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-900">Marcas</span>
                        <span className="text-[11px] text-zinc-400 font-medium">({brands.length} totales)</span>
                    </div>
                }
            >
                <NewBrandDialog
                    trigger={
                        <AdminButton size="sm" icon={Plus}>
                            Nueva Marca
                        </AdminButton>
                    }
                />
            </AdminActionBar>

            <BrandTable brands={brands} />
        </AdminPageContainer>
    );
}

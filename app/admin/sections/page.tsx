// File: frontend/app/admin/sections/page.tsx
import { getAdminSections } from "@/src/services/section-service";
import SectionFiltersComponent from "@/components/admin/sections/SectionFiltersComponent";
import SectionTableList from "@/components/admin/sections/SectionTableList";
import SectionPaginationWrapper from "@/components/admin/sections/SectionPaginationWrapper";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import { AdminActionBar } from "@/src/components/admin/layout/admin-action-bar";
import { AdminCardWrapper } from "@/src/components/admin/layout/admin-card-wrapper";
import { Plus } from "lucide-react";
import Link from "next/link";
import type { SectionType } from "@/src/schemas/section.schema";

interface SearchParams {
    page?: string;
    limit?: string;
    type?: string;
    isActive?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function AdminSectionsPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 10));
    const typeFilter = params.type?.trim() as SectionType | undefined;

    const res = await getAdminSections(page, limit, { type: typeFilter, isActive: params.isActive });

    const sections = res?.data || [];
    const pagination = res?.pagination ?? { total: 0, page, limit, totalPages: 1 };

    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <AdminActionBar
                leftContent={
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-900">
                            Secciones de la Tienda
                        </span>
                        <span className="text-[11px] text-zinc-400 font-medium">
                            ({pagination.total} totales)
                        </span>
                    </div>
                }
            >
                <Link
                    href="/admin/sections/new"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                    <Plus className="h-3.5 w-3.5 stroke-[2]" />
                    <span>Nueva Sección</span>
                </Link>
            </AdminActionBar>

            <SectionFiltersComponent
                filters={{
                    type: typeFilter,
                    isActive: params.isActive,
                }}
            />

            <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
                <SectionTableList initialSections={sections} />
                <SectionPaginationWrapper pagination={pagination} />
            </AdminCardWrapper>
        </AdminPageContainer>
    );
}

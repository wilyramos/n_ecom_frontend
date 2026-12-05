// File: frontend/app/admin/slider/page.tsx
import Link from "next/link";
import { Plus } from "lucide-react";
import { SliderService } from "@/src/services/slider-service";
import SliderFilters from "@/components/admin/slider/SliderFilters";
import SliderTable from "@/components/admin/slider/SliderTable";
import SliderPaginationWrapper from "@/components/admin/slider/SliderPaginationWrapper";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import { AdminActionBar } from "@/src/components/admin/layout/admin-action-bar";
import { AdminCardWrapper } from "@/src/components/admin/layout/admin-card-wrapper";

interface SearchParams {
    page?:     string;
    limit?:    string;
    search?:   string;
    isActive?: string;
    layout?:   string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function SliderPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page   = Math.max(1, Number(params.page ?? 1));
    const limit  = Math.max(1, Number(params.limit ?? 10));
    const search = params.search?.trim() || undefined;
    const layout = params.layout?.trim() || undefined;
    const isActive =
        params.isActive === "true"  ? true  :
        params.isActive === "false" ? false :
        undefined;

    const { data: banners, pagination } = await SliderService.getAllAdmin({
        page,
        limit,
        search,
        isActive,
        layout,
    });

    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <AdminActionBar
                leftContent={
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-900">
                            Slider Banners
                        </span>
                        <span className="text-[11px] text-zinc-400 font-medium">
                            ({pagination.total} totales)
                        </span>
                    </div>
                }
            >
                <Link
                    href="/admin/slider/new"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                    <Plus className="h-3.5 w-3.5 stroke-[2]" />
                    <span>Nuevo Banner</span>
                </Link>
            </AdminActionBar>

            <SliderFilters
                filters={{
                    search:   params.search,
                    isActive: params.isActive,
                    layout:   params.layout,
                }}
            />

            <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
                <SliderTable banners={banners} />
                <SliderPaginationWrapper pagination={pagination} />
            </AdminCardWrapper>
        </AdminPageContainer>
    );
}

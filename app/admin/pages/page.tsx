// File: frontend/app/admin/pages/page.tsx

import React from 'react';
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageService } from "@/src/services/page-service";
import PageFiltersComponent from "@/components/admin/pages/PageFiltersComponent";
import PageTableList from '@/components/admin/pages/PageTableList';
import SectionPaginationWrapper from "@/components/admin/sections/SectionPaginationWrapper";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import { AdminActionBar } from "@/src/components/admin/layout/admin-action-bar";
import { AdminCardWrapper } from "@/src/components/admin/layout/admin-card-wrapper";
import { PagesQuerySchema } from "@/src/schemas/page.schema";

interface SearchParams {
    page?: string;
    limit?: string;
    isActive?: string;
}

interface PageProps {
    searchParams: Promise<SearchParams>;
}

export default async function AdminPagesPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const page = Math.max(1, Number(params.page ?? 1));
    const limit = Math.max(1, Number(params.limit ?? 10));

    // Validación controlada de los parámetros de consulta con el esquema del frontend
    const queryParsed = PagesQuerySchema.parse({
        page,
        limit,
    });

    const res = await PageService.getAllPages(queryParsed);

    const pagesData = res?.data || [];
    const pagination = res?.pagination ?? { total: 0, page, limit, totalPages: 1 };

    // El backend no filtra por isActive: se filtra la página actual en el servidor
    const filteredPages = params.isActive
        ? pagesData.filter(p => String(p.isActive) === params.isActive)
        : pagesData;

    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <AdminActionBar
                leftContent={
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-900">
                            Páginas de contenido
                        </span>
                        <span className="text-[11px] text-zinc-400 font-medium">
                            ({pagination.total} totales)
                        </span>
                    </div>
                }
            >
                <Link
                    href="/admin/pages/create"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg shadow-2xs transition-colors cursor-pointer"
                >
                    <Plus className="h-3.5 w-3.5 stroke-[2]" />
                    <span>Nueva Página</span>
                </Link>
            </AdminActionBar>

            <PageFiltersComponent
                filters={{
                    isActive: params.isActive
                }}
            />

            <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
                <PageTableList initialPages={filteredPages} />
                <SectionPaginationWrapper pagination={pagination} />
            </AdminCardWrapper>
        </AdminPageContainer>
    );
}

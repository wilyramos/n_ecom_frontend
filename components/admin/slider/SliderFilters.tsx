// File: frontend/components/admin/slider/SliderFilters.tsx
"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminSelect } from "@/src/components/admin/layout/admin-form-group";
import { AdminFilterBar } from "@/src/components/admin/layout/admin-filter-bar";

interface Filters {
    search?: string;
    isActive?: string;
    layout?: string;
}

interface SliderFiltersProps {
    filters: Filters;
}

export default function SliderFilters({ filters }: SliderFiltersProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [, startTransition] = useTransition();

    const setParam = (key: string, value: string | undefined) => {
        const params = new URLSearchParams(searchParams.toString());
        if (!value) {
            params.delete(key);
        } else {
            params.set(key, value);
        }
        params.set("page", "1");
        startTransition(() => {
            router.push(`/admin/slider?${params.toString()}`);
        });
    };

    const activeFilterCount = [filters.search, filters.isActive, filters.layout].filter(Boolean).length;

    return (
        <AdminFilterBar
            searchPlaceholder="Buscar banner por título o subtítulo..."
            searchValue={filters.search ?? ""}
            onSearchChange={(value) => setParam("search", value || undefined)}
            onReset={
                activeFilterCount > 0
                    ? () => startTransition(() => router.push("/admin/slider"))
                    : undefined
            }
            onRefresh={() => startTransition(() => router.refresh())}
            filters={
                <div className="flex items-center gap-1.5 flex-wrap">
                    <AdminSelect
                        value={filters.layout ?? ""}
                        onChange={(e) => setParam("layout", e.target.value || undefined)}
                        className="h-7 py-0 px-2 text-[11px] w-44 font-medium text-zinc-700 bg-white border-zinc-200"
                    >
                        <option value="">Layout: Todos</option>
                        <option value="image-only">Solo medio</option>
                        <option value="background-media">Medio de fondo con texto</option>
                    </AdminSelect>

                    <AdminSelect
                        value={filters.isActive ?? ""}
                        onChange={(e) => setParam("isActive", e.target.value || undefined)}
                        className="h-7 py-0 px-2 text-[11px] w-32 font-medium text-zinc-700 bg-white border-zinc-200"
                    >
                        <option value="">Estado: Todos</option>
                        <option value="true">Activos</option>
                        <option value="false">Inactivos</option>
                    </AdminSelect>
                </div>
            }
        />
    );
}

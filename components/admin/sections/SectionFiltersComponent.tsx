// File: frontend/components/admin/sections/SectionFiltersComponent.tsx
"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SECTION_TYPE_LABELS, SectionType } from "@/src/schemas/section.schema";
import { AdminSelect } from "@/src/components/admin/layout/admin-form-group";
import { AdminFilterBar } from "@/src/components/admin/layout/admin-filter-bar";

interface FiltersProps {
    filters: {
        type?: SectionType;
        isActive?: string;
    };
}

export default function SectionFiltersComponent({ filters }: FiltersProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [, startTransition] = useTransition();

    const handleFilterChange = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        params.set("page", "1"); // Reiniciar a la primera página tras filtrar
        startTransition(() => {
            router.push(`/admin/sections?${params.toString()}`);
        });
    };

    const activeFilterCount = [filters.type, filters.isActive].filter(Boolean).length;

    return (
        <AdminFilterBar
            onReset={
                activeFilterCount > 0
                    ? () => startTransition(() => router.push("/admin/sections"))
                    : undefined
            }
            onRefresh={() => startTransition(() => router.refresh())}
            filters={
                <div className="flex items-center gap-1.5 flex-wrap">
                    <AdminSelect
                        value={filters.type || ""}
                        onChange={(e) => handleFilterChange("type", e.target.value)}
                        className="h-7 py-0 px-2 text-[11px] w-48 font-medium text-zinc-700 bg-white border-zinc-200"
                    >
                        <option value="">Tipo: Todos</option>
                        {Object.entries(SECTION_TYPE_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </AdminSelect>

                    <AdminSelect
                        value={filters.isActive || ""}
                        onChange={(e) => handleFilterChange("isActive", e.target.value)}
                        className="h-7 py-0 px-2 text-[11px] w-32 font-medium text-zinc-700 bg-white border-zinc-200"
                    >
                        <option value="">Estado: Todos</option>
                        <option value="true">Activas</option>
                        <option value="false">Inactivas</option>
                    </AdminSelect>
                </div>
            }
        />
    );
}

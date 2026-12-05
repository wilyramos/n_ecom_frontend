// File: frontend/components/admin/pages/PageFiltersComponent.tsx

"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminSelect } from "@/src/components/admin/layout/admin-form-group";
import { AdminFilterBar } from "@/src/components/admin/layout/admin-filter-bar";

interface Filters {
    isActive?: string;
}

interface Props {
    filters: Filters;
}

export default function PageFiltersComponent({ filters }: Props) {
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

        params.set("page", "1");

        startTransition(() => {
            router.push(`/admin/pages?${params.toString()}`);
        });
    };

    return (
        <AdminFilterBar
            onReset={
                filters.isActive
                    ? () => startTransition(() => router.push("/admin/pages"))
                    : undefined
            }
            onRefresh={() => startTransition(() => router.refresh())}
            filters={
                <AdminSelect
                    value={filters.isActive || ""}
                    onChange={(e) => handleFilterChange("isActive", e.target.value)}
                    className="h-7 py-0 px-2 text-[11px] w-40 font-medium text-zinc-700 bg-white border-zinc-200"
                >
                    <option value="">Estado: Todos</option>
                    <option value="true">Activas / Publicadas</option>
                    <option value="false">Ocultas / Borradores</option>
                </AdminSelect>
            }
        />
    );
}

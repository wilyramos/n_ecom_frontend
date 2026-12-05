// File: frontend/components/admin/advertisements/AdvertisementFiltersComponent.tsx
"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AD_LAYOUT_LABELS, AdLayout } from "@/src/schemas/advertisement.schema";
import { AdminSelect } from "@/src/components/admin/layout/admin-form-group";
import { AdminFilterBar } from "@/src/components/admin/layout/admin-filter-bar";

interface AdvertisementFiltersComponentProps {
  filters: {
    layout?: AdLayout;
    isActive?: string;
  };
}

export default function AdvertisementFiltersComponent({
  filters,
}: AdvertisementFiltersComponentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value.trim() !== "") {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    params.set("page", "1");
    startTransition(() => {
      router.push(`/admin/advertisements?${params.toString()}`);
    });
  };

  const activeFilterCount = [filters.layout, filters.isActive].filter(Boolean).length;

  return (
    <AdminFilterBar
      onReset={
        activeFilterCount > 0
          ? () => startTransition(() => router.push("/admin/advertisements"))
          : undefined
      }
      onRefresh={() => startTransition(() => router.refresh())}
      filters={
        <div className="flex items-center gap-1.5 flex-wrap">
          <AdminSelect
            value={filters.layout || ""}
            onChange={(e) => handleFilterChange("layout", e.target.value)}
            className="h-7 py-0 px-2 text-[11px] w-44 font-medium text-zinc-700 bg-white border-zinc-200"
          >
            <option value="">Formato: Todos</option>
            {Object.entries(AD_LAYOUT_LABELS).map(([value, label]) => (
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
            <option value="true">Activos</option>
            <option value="false">Pausados</option>
          </AdminSelect>
        </div>
      }
    />
  );
}

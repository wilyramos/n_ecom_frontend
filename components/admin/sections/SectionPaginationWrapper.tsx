// File: components/admin/sections/SectionPaginationWrapper.tsx
"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AdminTablePagination } from "@/src/components/admin/layout/admin-table-pagination";
import type { Pagination } from "@/src/schemas/pagination.schema";

interface SectionPaginationWrapperProps {
    pagination: Pagination;
}

export default function SectionPaginationWrapper({ pagination }: SectionPaginationWrapperProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const updateParams = (page: number, limit: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", page.toString());
        params.set("limit", limit.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    return (
        <AdminTablePagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            pageSize={pagination.limit}
            totalItems={pagination.total}
            onPageChange={(p) => updateParams(p, pagination.limit)}
            onPageSizeChange={(s) => updateParams(1, s)}
        />
    );
}
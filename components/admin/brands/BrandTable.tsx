// File: frontend/components/admin/brands/BrandTable.tsx
"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Pencil } from "lucide-react";
import { Brand } from "@/src/services/brands";
import BrandDialog from "./BrandDialog";
import { AdminCardWrapper } from "@/src/components/admin/layout/admin-card-wrapper";
import { AdminFilterBar } from "@/src/components/admin/layout/admin-filter-bar";
import { AdminSelect } from "@/src/components/admin/layout/admin-form-group";
import {
    AdminTable,
    AdminTableHead,
    AdminTableHeaderCell,
    AdminTableCell,
    AdminTableEmpty,
} from "@/src/components/admin/layout/admin-table";
import { AdminTablePagination } from "@/src/components/admin/layout/admin-table-pagination";
import { AdminStatusBadge } from "@/src/components/admin/layout/admin-status-badge";
import { AdminButton } from "@/src/components/admin/layout/admin-button";

/** La API devuelve todas las marcas: búsqueda, filtro y paginación se hacen en el cliente */
export default function BrandTable({ brands }: { brands: Brand[] }) {
    const router = useRouter();
    const [, startTransition] = useTransition();
    const [search, setSearch] = useState("");
    const [estado, setEstado] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    const filtradas = useMemo(() => {
        const q = search.toLowerCase();
        return brands.filter(
            (b) =>
                (!q || b.nombre.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q)) &&
                (!estado || String(b.isActive) === estado)
        );
    }, [brands, search, estado]);

    const totalPages = Math.max(1, Math.ceil(filtradas.length / limit));
    const paginaActual = Math.min(page, totalPages);
    const visibles = filtradas.slice((paginaActual - 1) * limit, paginaActual * limit);
    const activeFilterCount = [search, estado].filter(Boolean).length;

    return (
        <>
            <AdminFilterBar
                searchPlaceholder="Buscar por nombre o slug..."
                searchValue={search}
                onSearchChange={(v) => {
                    setSearch(v);
                    setPage(1);
                }}
                activeCount={activeFilterCount}
                onReset={
                    activeFilterCount > 0
                        ? () => {
                              setSearch("");
                              setEstado("");
                              setPage(1);
                          }
                        : undefined
                }
                onRefresh={() => startTransition(() => router.refresh())}
                filters={
                    <AdminSelect
                        value={estado}
                        onChange={(e) => {
                            setEstado(e.target.value);
                            setPage(1);
                        }}
                        className="h-7 py-0 px-2 text-[11px] w-32 font-medium text-zinc-700 bg-white border-zinc-200"
                    >
                        <option value="">Estado: Todos</option>
                        <option value="true">Activas</option>
                        <option value="false">Inactivas</option>
                    </AdminSelect>
                }
            />

            <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
                <AdminTable className="min-w-[640px]">
                    <AdminTableHead>
                        <tr>
                            <AdminTableHeaderCell width="70px">Logo</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="220px">Nombre</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="220px">Slug</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="110px">Estado</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="60px" align="right">Acciones</AdminTableHeaderCell>
                        </tr>
                    </AdminTableHead>
                    <tbody className="divide-y divide-zinc-100 bg-white">
                        {visibles.length === 0 ? (
                            <AdminTableEmpty title="No se encontraron marcas" colSpan={5} />
                        ) : (
                            visibles.map((b) => (
                                <tr key={b._id} className="hover:bg-zinc-50/60 transition-colors text-xs">
                                    <AdminTableCell>
                                        {b.logo ? (
                                            <Image
                                                src={b.logo}
                                                alt={b.nombre}
                                                width={40}
                                                height={40}
                                                className="h-8 w-8 object-contain rounded-md bg-zinc-50 border border-zinc-200/80"
                                            />
                                        ) : (
                                            <span className="text-zinc-400 text-[11px]">—</span>
                                        )}
                                    </AdminTableCell>
                                    <AdminTableCell className="font-medium text-zinc-900">{b.nombre}</AdminTableCell>
                                    <AdminTableCell className="font-mono text-zinc-400 text-[11px]">{b.slug}</AdminTableCell>
                                    <AdminTableCell>
                                        <AdminStatusBadge status={b.isActive ? "active" : "inactive"} />
                                    </AdminTableCell>
                                    <AdminTableCell align="right">
                                        <BrandDialog
                                            brand={b}
                                            trigger={
                                                <AdminButton
                                                    variant="ghost"
                                                    size="icon"
                                                    title="Editar marca"
                                                    className="h-6 w-6 text-zinc-400 hover:text-zinc-900"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </AdminButton>
                                            }
                                        />
                                    </AdminTableCell>
                                </tr>
                            ))
                        )}
                    </tbody>
                </AdminTable>

                <AdminTablePagination
                    currentPage={paginaActual}
                    totalPages={totalPages}
                    pageSize={limit}
                    totalItems={filtradas.length}
                    onPageChange={setPage}
                    onPageSizeChange={(size) => {
                        setLimit(size);
                        setPage(1);
                    }}
                />
            </AdminCardWrapper>
        </>
    );
}

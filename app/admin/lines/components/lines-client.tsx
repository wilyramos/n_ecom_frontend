"use client";

import { useState, useActionState, useEffect, useMemo, startTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { ProductLine, initialState } from "@/src/schemas/line.schema";
import { deleteLineAction } from "@/actions/line/lines.actions";
import type { Brand } from "@/src/services/brands";

import { LineModal } from "./line-modal";
import { ConfirmModal } from "@/components/ui/modals/confirm-modal";
import { AdminActionBar } from "@/src/components/admin/layout/admin-action-bar";
import { AdminButton } from "@/src/components/admin/layout/admin-button";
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

interface LinesClientProps {
    initialData: ProductLine[];
    brands: Brand[];
    categories: { _id: string; nombre: string }[];
}

const SELECT_CLASS = "h-7 py-0 px-2 text-[11px] font-medium text-zinc-700 bg-white border-zinc-200";

/** La API devuelve todas las líneas: búsqueda, filtros y paginación se hacen en el cliente */
export function LinesClient({ initialData, brands, categories }: LinesClientProps) {
    const router = useRouter();
    const [deleteState, deleteAction, isDeleting] = useActionState(deleteLineAction, initialState);

    // Estados UI
    const [isOpenForm, setIsOpenForm] = useState(false);
    const [isOpenDelete, setIsOpenDelete] = useState(false);
    const [editingLine, setEditingLine] = useState<ProductLine | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    // Filtros y paginación
    const [search, setSearch] = useState("");
    const [marca, setMarca] = useState("");
    const [estado, setEstado] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    // Escuchar resultado del Delete Action
    useEffect(() => {
        if (deleteState.timestamp) {
            if (deleteState.success) {
                toast.success(deleteState.message);
                setIsOpenDelete(false);
                setDeleteId(null);
            } else {
                toast.error(deleteState.message);
            }
        }
    }, [deleteState]);

    const filtradas = useMemo(() => {
        const q = search.toLowerCase();
        return initialData.filter(
            (l) =>
                (!q || l.nombre.toLowerCase().includes(q) || l.slug.toLowerCase().includes(q)) &&
                (!marca || l.brand?._id === marca) &&
                (!estado || String(l.isActive) === estado)
        );
    }, [initialData, search, marca, estado]);

    const totalPages = Math.max(1, Math.ceil(filtradas.length / limit));
    const paginaActual = Math.min(page, totalPages);
    const visibles = filtradas.slice((paginaActual - 1) * limit, paginaActual * limit);
    const activeFilterCount = [search, marca, estado].filter(Boolean).length;

    const conReinicio = <T,>(setter: (v: T) => void) => (v: T) => {
        setter(v);
        setPage(1);
    };

    // Handlers
    const handleCreate = () => {
        setEditingLine(null);
        setIsOpenForm(true);
    };

    const handleEdit = (line: ProductLine) => {
        setEditingLine(line);
        setIsOpenForm(true);
    };

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
        setIsOpenDelete(true);
    };

    const onConfirmDelete = () => {
        if (deleteId) {
            startTransition(() => {
                deleteAction(deleteId);
            });
        }
    };

    return (
        <>
            <AdminActionBar
                leftContent={
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-900">Líneas de Producto</span>
                        <span className="text-[11px] text-zinc-400 font-medium">({initialData.length} totales)</span>
                    </div>
                }
            >
                <AdminButton size="sm" icon={Plus} onClick={handleCreate}>
                    Nueva Línea
                </AdminButton>
            </AdminActionBar>

            <AdminFilterBar
                searchPlaceholder="Buscar por nombre o slug..."
                searchValue={search}
                onSearchChange={conReinicio(setSearch)}
                activeCount={activeFilterCount}
                onReset={
                    activeFilterCount > 0
                        ? () => {
                              setSearch("");
                              setMarca("");
                              setEstado("");
                              setPage(1);
                          }
                        : undefined
                }
                onRefresh={() => startTransition(() => router.refresh())}
                filters={
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <AdminSelect
                            value={marca}
                            onChange={(e) => conReinicio(setMarca)(e.target.value)}
                            className={`${SELECT_CLASS} w-40`}
                        >
                            <option value="">Marca: Todas</option>
                            {brands.map((b) => (
                                <option key={b._id} value={b._id}>
                                    {b.nombre}
                                </option>
                            ))}
                        </AdminSelect>
                        <AdminSelect
                            value={estado}
                            onChange={(e) => conReinicio(setEstado)(e.target.value)}
                            className={`${SELECT_CLASS} w-32`}
                        >
                            <option value="">Estado: Todos</option>
                            <option value="true">Activas</option>
                            <option value="false">Inactivas</option>
                        </AdminSelect>
                    </div>
                }
            />

            <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
                <AdminTable className="min-w-[760px]">
                    <AdminTableHead>
                        <tr>
                            <AdminTableHeaderCell width="240px">Nombre</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="200px">Slug</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="160px">Marca</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="160px">Categoría</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="110px">Estado</AdminTableHeaderCell>
                            <AdminTableHeaderCell width="80px" align="right">Acciones</AdminTableHeaderCell>
                        </tr>
                    </AdminTableHead>
                    <tbody className="divide-y divide-zinc-100 bg-white">
                        {visibles.length === 0 ? (
                            <AdminTableEmpty title="No se encontraron líneas" colSpan={6} />
                        ) : (
                            visibles.map((line) => (
                                <tr key={line._id} className="hover:bg-zinc-50/60 transition-colors text-xs">
                                    <AdminTableCell className="font-medium text-zinc-900">{line.nombre}</AdminTableCell>
                                    <AdminTableCell className="font-mono text-zinc-400 text-[11px]">{line.slug}</AdminTableCell>
                                    <AdminTableCell className="text-zinc-700">{line.brand?.nombre ?? "—"}</AdminTableCell>
                                    <AdminTableCell className="text-zinc-700">{line.category?.nombre ?? "—"}</AdminTableCell>
                                    <AdminTableCell>
                                        <AdminStatusBadge status={line.isActive ? "active" : "inactive"} />
                                    </AdminTableCell>
                                    <AdminTableCell align="right">
                                        <div className="flex justify-end gap-1">
                                            <AdminButton
                                                variant="ghost"
                                                size="icon"
                                                title="Editar línea"
                                                onClick={() => handleEdit(line)}
                                                className="h-6 w-6 text-zinc-400 hover:text-zinc-900"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </AdminButton>
                                            <AdminButton
                                                variant="ghost"
                                                size="icon"
                                                title="Eliminar línea"
                                                onClick={() => handleDeleteClick(line._id)}
                                                className="h-6 w-6 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </AdminButton>
                                        </div>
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

            <LineModal
                isOpen={isOpenForm}
                onClose={() => setIsOpenForm(false)}
                initialData={editingLine}
                brands={brands}
                categories={categories}
            />

            <ConfirmModal
                isOpen={isOpenDelete}
                onClose={() => setIsOpenDelete(false)}
                onConfirm={onConfirmDelete}
                loading={isDeleting}
                title="¿Estás seguro?"
                description="Esta acción no se puede deshacer. Se eliminará permanentemente la línea seleccionada."
                confirmText="Sí, eliminar"
                variant="destructive"
            />
        </>
    );
}

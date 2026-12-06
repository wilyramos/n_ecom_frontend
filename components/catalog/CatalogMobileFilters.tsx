"use client";

import { useCatalogNav } from "./hooks/useCatalogNav";
import CatalogSidebar from "./CatalogSidebar";
import type { CatalogFilters } from "@/src/schemas/catalog";
import { cn } from "@/lib/utils";
import { LuListFilter, LuX } from "react-icons/lu";
import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
    DrawerClose,
} from "@/components/ui/drawer";

interface Props {
    filters: CatalogFilters;
    /** Total de productos con los filtros actuales (para el botón "Ver productos"). */
    totalProducts: number;
}

// Opciones sincronizadas con CatalogMobileSort y el Backend
const SORT_OPTIONS = [
    { label: "Más recientes", value: "recientes" },
    { label: "Relevancia", value: "relevancia" },
    { label: "Mayor descuento", value: "discount" },
    { label: "Menor precio", value: "price-asc" },
    { label: "Mayor precio", value: "price-desc" },
    { label: "Nombre A - Z", value: "name-asc" },
];

export default function CatalogMobileFilters({ filters, totalProducts }: Props) {
    const { hasFilters, activeCount, clearFilters, updateFilter, searchParams } = useCatalogNav();

    // Fallback unificado a 'recientes'
    const currentSort = searchParams.get("sort") || "recientes";
    const sortLabel = SORT_OPTIONS.find((o) => o.value === currentSort)?.label ?? "Más recientes";

    return (
        <Drawer>
            <DrawerTrigger asChild>
                <button
                    type="button"
                    className="flex h-9 w-full items-center gap-2 rounded-xl border border-brand-silver-border bg-background px-3 text-xs font-medium text-brand-charcoal transition-all duration-150 hover:border-brand-gris active:scale-[0.99] lg:hidden"
                >
                    <LuListFilter className="h-3.5 w-3.5 text-brand-charcoal/70" />
                    <span>Filtrar y ordenar</span>
                    {activeCount > 0 && (
                        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-charcoal px-1 text-[10px] font-semibold text-white">
                            {activeCount}
                        </span>
                    )}
                    <span className="ml-auto truncate text-[11px] text-fg-muted">{sortLabel}</span>
                </button>
            </DrawerTrigger>

            <DrawerContent className="flex h-[88dvh] max-h-[88dvh] flex-col border-t border-brand-silver-border bg-background">
                {/* Encabezado */}
                <DrawerHeader className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-brand-silver-border px-4 py-3 text-left">
                    <div className="min-w-0">
                        <DrawerTitle className="flex items-center gap-2 text-sm font-bold text-brand-charcoal">
                            Filtrar y ordenar
                            {activeCount > 0 && (
                                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-charcoal px-1 text-[10px] font-semibold text-white">
                                    {activeCount}
                                </span>
                            )}
                        </DrawerTitle>
                        <DrawerDescription className="text-[11px] text-fg-muted">
                            {totalProducts.toLocaleString("es-PE")}{" "}
                            {totalProducts === 1 ? "producto" : "productos"}
                        </DrawerDescription>
                    </div>

                    <DrawerClose asChild>
                        <button
                            type="button"
                            aria-label="Cerrar filtros"
                            className="rounded-full p-1.5 text-brand-charcoal transition-colors hover:bg-brand-gris/15"
                        >
                            <LuX className="h-4 w-4" />
                        </button>
                    </DrawerClose>
                </DrawerHeader>

                {/* Contenido desplazable */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4">
                    {/* Ordenar */}
                    <section className="pb-4">
                        <h3 className="pb-2.5 text-xs font-semibold uppercase tracking-wider text-brand-charcoal">
                            Ordenar por
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                            {SORT_OPTIONS.map((option) => {
                                const isActive = currentSort === option.value;
                                return (
                                    <button
                                        type="button"
                                        key={option.value}
                                        onClick={() => updateFilter("sort", option.value)}
                                        aria-pressed={isActive}
                                        className={cn(
                                            "rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                                            isActive
                                                ? "border-brand-charcoal bg-brand-charcoal font-semibold text-white"
                                                : "border-brand-silver-border bg-background text-brand-charcoal hover:border-brand-gris"
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* Filtros */}
                    <CatalogSidebar filters={filters} inDrawer />
                </div>

                {/* Acciones fijas */}
                <DrawerFooter className="shrink-0 flex-row gap-2 border-t border-brand-silver-border bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    <button
                        type="button"
                        onClick={clearFilters}
                        disabled={!hasFilters}
                        className="h-11 flex-1 rounded-xl border border-brand-silver-border text-sm font-semibold text-brand-charcoal transition-colors hover:border-brand-gris disabled:opacity-40"
                    >
                        Limpiar
                    </button>
                    <DrawerClose asChild>
                        <button
                            type="button"
                            className="h-11 flex-[2] rounded-xl bg-brand-charcoal text-sm font-semibold text-white transition-opacity hover:opacity-90"
                        >
                            Ver {totalProducts.toLocaleString("es-PE")}{" "}
                            {totalProducts === 1 ? "producto" : "productos"}
                        </button>
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}

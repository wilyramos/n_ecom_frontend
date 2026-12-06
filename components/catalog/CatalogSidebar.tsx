"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCatalogNav } from "./hooks/useCatalogNav";
import type { CatalogFilters } from "@/src/schemas/catalog";
import { cn } from "@/lib/utils";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import ActiveFiltersSidebar from "./ActiveFiltersSidebar";
import ColorCircle from "../ui/ColorCircle";
import { LuCheck, LuX } from "react-icons/lu";

interface Props {
    filters: CatalogFilters;
    /** Dentro del drawer móvil: el drawer ya tiene su propio título y botón "Limpiar". */
    inDrawer?: boolean;
}

/** Cantidad de opciones visibles antes de "Ver más". */
const VISIBLES = 6;

const formatoSoles = (n: number) => `S/ ${n.toLocaleString("es-PE")}`;

const parseStorageToValue = (valueStr: string): number => {
    const match = valueStr.toLowerCase().replace(/\s+/g, "").match(/^(\d+(?:\.\d+)?)(gb|tb|mb)$/);
    if (!match) return 0;
    const num = parseFloat(match[1]);
    if (match[2] === "tb") return num * 1024;
    if (match[2] === "mb") return num / 1024;
    return num;
};

export default function CatalogSidebar({ filters, inDrawer = false }: Props) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const {
        setCategory,
        setBrand,
        setLine,
        updateFilter,
        isCategoryActive,
        isBrandActive,
        isLineActive,
        hasFilters,
        activeCount,
        clearFilters,
    } = useCatalogNav();

    // ---------- Precio ----------
    const limitPrices = useMemo(() => {
        const fallback = { min: 0, max: 5000 };
        const record = filters.price?.[0];
        if (!record) return fallback;
        return { min: record.min ?? fallback.min, max: record.max ?? fallback.max };
    }, [filters.price]);

    const currentPriceRange = useMemo(() => {
        const raw = searchParams.get("priceRange");
        if (!raw) return null;
        const [min, max] = raw.split("-").map(Number);
        return isNaN(min) || isNaN(max) ? null : { min, max };
    }, [searchParams]);

    const [priceRangeValue, setPriceRangeValue] = useState<[number, number]>([
        limitPrices.min,
        limitPrices.max,
    ]);

    useEffect(() => {
        setPriceRangeValue(
            currentPriceRange
                ? [currentPriceRange.min, currentPriceRange.max]
                : [limitPrices.min, limitPrices.max]
        );
    }, [currentPriceRange, limitPrices]);

    useEffect(() => {
        const urlMin = currentPriceRange?.min ?? limitPrices.min;
        const urlMax = currentPriceRange?.max ?? limitPrices.max;
        const [currentMin, currentMax] = priceRangeValue;

        if (currentMin === urlMin && currentMax === urlMax) return;

        const delayDebounce = setTimeout(() => {
            const newParams = new URLSearchParams(searchParams.toString());
            newParams.delete("page");

            if (currentMin === limitPrices.min && currentMax === limitPrices.max) {
                newParams.delete("priceRange");
            } else {
                newParams.set("priceRange", `${currentMin}-${currentMax}`);
            }

            router.push(`${window.location.pathname}?${newParams.toString()}`, { scroll: false });
        }, 400);

        return () => clearTimeout(delayDebounce);
    }, [priceRangeValue, limitPrices, currentPriceRange, searchParams, router]);

    // ---------- Orden de opciones ----------
    const sortedFilters = useMemo(() => {
        const porNombre = <T extends { nombre: string }>(list: T[]) =>
            [...list].sort((a, b) => a.nombre.localeCompare(b.nombre));

        return {
            categories: porNombre(filters.categories),
            brands: porNombre(filters.brands),
            lines: porNombre(filters.lines),
            atributos: [...filters.atributos]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((attr) => {
                    const nombre = attr.name.toLowerCase();
                    const isStorage =
                        nombre.includes("almacenamiento") ||
                        nombre.includes("capacidad") ||
                        nombre.includes("memoria");

                    const values = [...attr.values].sort((a, b) => {
                        if (isStorage) {
                            const valA = parseStorageToValue(a.value);
                            const valB = parseStorageToValue(b.value);
                            if (valA !== 0 || valB !== 0) return valA - valB;
                        }
                        return a.value.localeCompare(b.value);
                    });

                    return { ...attr, values };
                }),
        };
    }, [filters]);

    // Secciones abiertas: siempre categorías y precio, más las que tengan algo seleccionado
    const defaultExpanded = useMemo(() => {
        const abiertas = ["categorias", "precio"];
        if (filters.brands.some((b) => isBrandActive(b.slug))) abiertas.push("marcas");
        if (filters.lines.some((l) => isLineActive(l.slug))) abiertas.push("modelos");
        filters.atributos.forEach((attr) => {
            if (searchParams.getAll(attr.name).length > 0) abiertas.push(`attr-${attr.name}`);
        });
        return abiertas;
        // Solo al montar: después el usuario decide qué abrir o cerrar
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const precioActivo = currentPriceRange !== null;

    return (
        <div className={cn("w-full select-none", inDrawer ? "pb-4" : "pb-12")}>
            {/* Encabezado + filtros activos */}
            {!inDrawer && (
                <div className="flex items-center justify-between pb-3">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-charcoal">
                        Filtros
                        {activeCount > 0 && (
                            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-charcoal px-1 text-[10px] font-semibold text-white">
                                {activeCount}
                            </span>
                        )}
                    </h2>
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="flex items-center gap-1 text-[11px] font-semibold text-fg-muted transition-colors hover:text-brand-charcoal"
                        >
                            <LuX className="h-3 w-3" />
                            Limpiar
                        </button>
                    )}
                </div>
            )}

            {hasFilters && (
                <div className="pb-4">
                    <ActiveFiltersSidebar compact />
                </div>
            )}

            <Accordion
                type="multiple"
                className="w-full border-t border-border-default"
                defaultValue={defaultExpanded}
            >
                {/* CATEGORÍAS */}
                {sortedFilters.categories.length > 0 && (
                    <FilterSection
                        value="categorias"
                        title="Categoría"
                        activos={sortedFilters.categories.filter((c) => isCategoryActive(c.slug)).length}
                    >
                        <OptionList
                            items={sortedFilters.categories.map((cat) => ({
                                key: cat.id,
                                label: cat.nombre,
                                count: cat.count,
                                active: isCategoryActive(cat.slug),
                                onClick: () => setCategory(cat.slug),
                            }))}
                            radio
                        />
                    </FilterSection>
                )}

                {/* MARCAS */}
                {sortedFilters.brands.length > 0 && (
                    <FilterSection
                        value="marcas"
                        title="Marca"
                        activos={sortedFilters.brands.filter((b) => isBrandActive(b.slug)).length}
                    >
                        <OptionList
                            items={sortedFilters.brands.map((brand) => ({
                                key: brand.id,
                                label: brand.nombre,
                                count: brand.count,
                                active: isBrandActive(brand.slug),
                                onClick: () => setBrand(brand.slug),
                            }))}
                        />
                    </FilterSection>
                )}

                {/* MODELOS */}
                {sortedFilters.lines.length > 0 && (
                    <FilterSection
                        value="modelos"
                        title="Modelo"
                        activos={sortedFilters.lines.filter((l) => isLineActive(l.slug)).length}
                    >
                        <OptionList
                            items={sortedFilters.lines.map((line) => ({
                                key: line.id,
                                label: line.nombre,
                                count: line.count,
                                active: isLineActive(line.slug),
                                onClick: () => setLine(line.slug),
                            }))}
                        />
                    </FilterSection>
                )}

                {/* PRECIO */}
                <FilterSection value="precio" title="Precio" activos={precioActivo ? 1 : 0}>
                    <div className="space-y-3 px-1 pt-1">
                        <Slider
                            min={limitPrices.min}
                            max={limitPrices.max}
                            step={10}
                            value={priceRangeValue}
                            onValueChange={(val) => setPriceRangeValue(val as [number, number])}
                            className="w-full"
                        />
                        <div className="flex items-center justify-between gap-2 text-[11px] font-medium tabular-nums text-brand-charcoal">
                            <span className="rounded-md border border-border-default px-2 py-1">
                                {formatoSoles(priceRangeValue[0])}
                            </span>
                            <span className="text-fg-muted">—</span>
                            <span className="rounded-md border border-border-default px-2 py-1">
                                {formatoSoles(priceRangeValue[1])}
                            </span>
                        </div>
                    </div>
                </FilterSection>

                {/* ATRIBUTOS DINÁMICOS */}
                {sortedFilters.atributos.map((attr) => {
                    const isColorAttr = attr.name.toLowerCase().includes("color");
                    const seleccionados = searchParams.getAll(attr.name);
                    return (
                        <FilterSection
                            key={attr.name}
                            value={`attr-${attr.name}`}
                            title={attr.name}
                            activos={seleccionados.length}
                        >
                            <OptionList
                                items={attr.values.map((valObj) => ({
                                    key: valObj.value,
                                    label: valObj.value,
                                    count: valObj.count,
                                    active: seleccionados.includes(valObj.value),
                                    onClick: () => updateFilter(attr.name, valObj.value),
                                    color: isColorAttr ? valObj.value : undefined,
                                }))}
                            />
                        </FilterSection>
                    );
                })}
            </Accordion>
        </div>
    );
}

// ---------------------------------------------------------------------------

function FilterSection({
    value,
    title,
    activos,
    children,
}: {
    value: string;
    title: string;
    activos: number;
    children: React.ReactNode;
}) {
    return (
        <AccordionItem value={value} className="border-b border-border-default">
            <AccordionTrigger className="justify-between py-3 text-xs font-semibold uppercase tracking-wider text-brand-charcoal hover:no-underline">
                <span className="flex items-center gap-2">
                    {title}
                    {activos > 0 && (
                        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-action/15 px-1 text-[10px] font-semibold text-brand-charcoal">
                            {activos}
                        </span>
                    )}
                </span>
            </AccordionTrigger>
            <AccordionContent className="pb-3">{children}</AccordionContent>
        </AccordionItem>
    );
}

interface Option {
    key: string;
    label: string;
    count: number;
    active: boolean;
    onClick: () => void;
    /** Si viene, se dibuja una muestra de color en lugar de la casilla. */
    color?: string;
}

function OptionList({ items, radio = false }: { items: Option[]; radio?: boolean }) {
    const [verTodo, setVerTodo] = useState(false);

    // Las opciones activas nunca quedan escondidas detrás de "Ver más"
    const ordenados = useMemo(
        () => [...items.filter((i) => i.active), ...items.filter((i) => !i.active)],
        [items]
    );
    const visibles = verTodo ? ordenados : ordenados.slice(0, VISIBLES);
    const ocultos = ordenados.length - VISIBLES;

    return (
        <div>
            <ul className={cn("flex flex-col", verTodo && ordenados.length > 12 && "max-h-72 overflow-y-auto pr-1")}>
                {visibles.map((item) => (
                    <li key={item.key}>
                        <button
                            type="button"
                            onClick={item.onClick}
                            aria-pressed={item.active}
                            className={cn(
                                "group flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left text-[13px] transition-colors",
                                item.active
                                    ? "font-semibold text-brand-charcoal"
                                    : "text-brand-gris hover:bg-brand-gris/10 hover:text-brand-charcoal"
                            )}
                        >
                            {item.color ? (
                                <span
                                    className={cn(
                                        "flex shrink-0 rounded-full ring-offset-1 ring-offset-background",
                                        item.active ? "ring-2 ring-brand-charcoal" : "ring-1 ring-border-default"
                                    )}
                                >
                                    <ColorCircle color={item.color} size={14} />
                                </span>
                            ) : (
                                <span
                                    className={cn(
                                        "flex h-4 w-4 shrink-0 items-center justify-center border transition-colors",
                                        radio ? "rounded-full" : "rounded",
                                        item.active
                                            ? "border-brand-charcoal bg-brand-charcoal text-white"
                                            : "border-border-default bg-background group-hover:border-brand-gris"
                                    )}
                                >
                                    {item.active &&
                                        (radio ? (
                                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                        ) : (
                                            <LuCheck className="h-3 w-3" strokeWidth={3} />
                                        ))}
                                </span>
                            )}
                            <span className="min-w-0 flex-1 truncate capitalize">{item.label}</span>
                            <span className="shrink-0 text-[11px] font-normal tabular-nums text-fg-muted">
                                {item.count}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            {ocultos > 0 && (
                <button
                    type="button"
                    onClick={() => setVerTodo((v) => !v)}
                    className="mt-1 px-1.5 text-xs font-semibold text-brand-charcoal underline-offset-4 hover:underline"
                >
                    {verTodo ? "Ver menos" : `Ver ${ocultos} más`}
                </button>
            )}
        </div>
    );
}

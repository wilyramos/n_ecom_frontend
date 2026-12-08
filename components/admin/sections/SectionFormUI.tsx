// File: frontend/src/components/admin/sections/SectionFormUI.tsx

"use client";

import { useState, ChangeEvent, useEffect, useRef, useCallback } from "react";
import {
    SectionResponse,
    SECTION_TYPE_LABELS,
    SectionType,
    SectionBlock,
    SectionSettings,
    MAX_BLOQUES_SECCION,
} from "@/src/schemas/section.schema";
import SectionRenderer, { type ProductoVistaPrevia } from "@/components/home/sections/SectionRenderer";
import PresentacionSeccion, { type AjustesPresentacion } from "./PresentacionSeccion";
import EditorTextoSimple from "./EditorTextoSimple";
import { FormActionState } from "@/actions/section-action";
import { Plus, Trash2, Save, ArrowLeft, AlertCircle, Info, Search, Loader2, CheckCircle2, ArrowUp, ArrowDown, Eye } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { MediaPicker } from "@/src/modules/media";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LocalBlockState {
    title: string;
    subtitle: string;
    imageUrl: string;
    imagenMovil: string;
    linkTo: string;
    botonTexto: string;
    productId: string;
}

const BLOQUE_VACIO: LocalBlockState = {
    title: "", subtitle: "", imageUrl: "", imagenMovil: "", linkTo: "", botonTexto: "", productId: "",
};

const CLAVES_PRESENTACION = [
    "subtitulo", "verTodoTexto", "verTodoUrl", "columnasMovil", "modoMovil", "proporcion",
    "ajusteImagen", "textoPosicion", "espaciado", "fondo", "ancho", "alineacion",
] as const;

interface ProductSearchResult {
    _id: string;
    nombre: string;
    precio: number;
    imagenes?: string[];
    slug?: string; // 👈 Añadido para poder armar la URL del producto
}

interface SectionFormUIProps {
    formAction: (payload: FormData) => void;
    state: FormActionState;
    isPending: boolean;
    initialData?: SectionResponse;
    titleLabel: string;
    subtitleLabel: string;
}

const SECTION_TYPE_DESCRIPTIONS: Record<SectionType, string> = {
    featured_collections: "Bloques de imagen con enlace. Ideal para destacar categorías o campañas visuales.",
    product_grid: "Productos del catálogo (búscalos con la lupa) y, si quieres, banners de imagen entre ellos.",
    rich_text: "Contenido editorial libre. No utiliza bloques; usa el campo de cuerpo de texto.",
    image_gallery: "Imágenes de la sección “Ubicación” de la portada, en el orden de los bloques. Reemplaza las fotos fijas de la tienda.",
};

function Required() {
    return <span className="text-destructive ml-0.5">*</span>;
}

function Field({
    label,
    required,
    error,
    hint,
    children,
}: {
    label: string;
    required?: boolean;
    error?: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">
                {label}{required && <Required />}
            </label>
            {children}
            {hint && !error && (
                <p className="text-xs text-muted-foreground">{hint}</p>
            )}
            {error && (
                <p className="flex items-center gap-1 text-xs text-destructive font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {error}
                </p>
            )}
        </div>
    );
}

export default function SectionFormUI({
    formAction,
    state,
    isPending,
    initialData,
    titleLabel,
    subtitleLabel,
}: SectionFormUIProps) {
    const isEditMode = !!initialData;
    const submitted = state.submitted;

    const resolveBlocks = (): LocalBlockState[] => {
        const source = submitted?.blocks ?? initialData?.blocks;
        return (
            (source as SectionBlock[] | undefined)?.map((b) => ({
                title: b.title ?? "",
                subtitle: b.subtitle ?? "",
                imageUrl: b.imageUrl ?? "",
                imagenMovil: b.imagenMovil ?? "",
                linkTo: b.linkTo ?? "",
                botonTexto: b.botonTexto ?? "",
                productId: typeof b.productId === "object" && b.productId
                    ? b.productId._id
                    : (b.productId ?? ""),
            })) ?? []
        );
    };

    const [blocks, setBlocks] = useState<LocalBlockState[]>(resolveBlocks);
    const [sectionType, setSectionType] = useState<SectionType>(
        (submitted?.type as SectionType) ?? (initialData?.type as SectionType) ?? "product_grid"
    );
    const [isActive, setIsActive] = useState<boolean>(
        submitted?.isActive !== undefined
            ? Boolean(submitted.isActive)
            : (initialData?.isActive ?? true)
    );
    const [showTitle, setShowTitle] = useState<boolean>(
        submitted?.settings?.showTitle !== undefined
            ? Boolean(submitted.settings.showTitle)
            : (initialData?.settings?.showTitle ?? true)
    );

    const settingsOrigen = (submitted?.settings ?? initialData?.settings ?? {}) as Partial<SectionSettings>;
    const resolverAjustes = (): AjustesPresentacion => {
        const a: AjustesPresentacion = {};
        for (const k of CLAVES_PRESENTACION) {
            const v = settingsOrigen[k];
            if (v !== undefined && v !== null) (a as Record<string, unknown>)[k] = v;
        }
        return a;
    };
    const [ajustes, setAjustes] = useState<AjustesPresentacion>(resolverAjustes);
    const [titulo, setTitulo] = useState<string>((submitted?.title as string) ?? initialData?.title ?? "");
    const [columnas, setColumnas] = useState<number>(Number(settingsOrigen.gridColumns) || 4);
    const [cuerpoTexto, setCuerpoTexto] = useState<string>(settingsOrigen.bodyText ?? "");

    // Nombre/imagen de los productos para la vista previa (los ya guardados vienen poblados)
    const [productosPreview, setProductosPreview] = useState<Record<string, ProductoVistaPrevia>>(() => {
        const mapa: Record<string, ProductoVistaPrevia> = {};
        (initialData?.blocks ?? []).forEach((b) => {
            if (b.productId && typeof b.productId === "object") {
                mapa[b.productId._id] = {
                    nombre: b.productId.nombre ?? "Producto",
                    imagen: b.productId.imagenes?.[0],
                    precio: b.productId.precio ?? undefined,
                };
            }
        });
        return mapa;
    });

    const errorCountRef = useRef(0);
    const [formKey, setFormKey] = useState(0);

    // ── ESTADOS DEL MODAL DE BÚSQUEDA DE PRODUCTOS ──
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [loadingSearch, setLoadingSearch] = useState(false);
    const [searchResults, setSearchResults] = useState<ProductSearchResult[]>([]);

    useEffect(() => {
        if (state.fields && !state.ok) {
            errorCountRef.current += 1;
            setFormKey(errorCountRef.current);
            setBlocks(resolveBlocks());
            setSectionType(
                (submitted?.type as SectionType) ??
                (initialData?.type as SectionType) ??
                "product_grid"
            );
            setIsActive(
                submitted?.isActive !== undefined
                    ? Boolean(submitted.isActive)
                    : (initialData?.isActive ?? true)
            );
            setShowTitle(
                submitted?.settings?.showTitle !== undefined
                    ? Boolean(submitted.settings.showTitle)
                    : (initialData?.settings?.showTitle ?? true)
            );
            setAjustes(resolverAjustes());
            setTitulo((submitted?.title as string) ?? initialData?.title ?? "");
            setColumnas(Number(settingsOrigen.gridColumns) || 4);
            setCuerpoTexto(settingsOrigen.bodyText ?? "");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state]);

    // ── LÓGICA DE BÚSQUEDA DE PRODUCTOS ──
    const handleSearch = useCallback(async (query: string) => {
        if (query.trim().length < 2) {
            setSearchResults([]);
            return;
        }
        setLoadingSearch(true);
        try {
            const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            setSearchResults(Array.isArray(data) ? data : (data.products || []));
        } catch (error) {
            console.error("Error searching products:", error);
            setSearchResults([]);
        } finally {
            setLoadingSearch(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchTerm) handleSearch(searchTerm);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchTerm, handleSearch]);

    const openProductSearch = (index: number) => {
        setActiveBlockIndex(index);
        setSearchTerm("");
        setSearchResults([]);
        setIsProductModalOpen(true);
    };

    const handleSelectProduct = (product: ProductSearchResult) => {
        if (activeBlockIndex !== null) {
            setProductosPreview((prev) => ({
                ...prev,
                [product._id]: { nombre: product.nombre, imagen: product.imagenes?.[0], precio: product.precio },
            }));
            setBlocks((prev) => {
                const updated = [...prev];
                // 👈 Armamos automáticamente el linkTo basado en el slug del producto
                const productUrl = product.slug ? `/productos/${product.slug}` : updated[activeBlockIndex].linkTo;
                
                updated[activeBlockIndex] = {
                    ...updated[activeBlockIndex],
                    productId: product._id,
                    linkTo: productUrl // Asignamos el destino automáticamente
                };
                return updated;
            });
        }
        setIsProductModalOpen(false);
    };

    // ── GESTIÓN DE BLOQUES ──
    const handleAddBlock = () => {
        if (blocks.length >= MAX_BLOQUES_SECCION) return;
        setBlocks((prev) => [...prev, { ...BLOQUE_VACIO }]);
    };

    const moverBloque = (i: number, delta: -1 | 1) => {
        setBlocks((prev) => {
            const j = i + delta;
            if (j < 0 || j >= prev.length) return prev;
            const copia = [...prev];
            [copia[i], copia[j]] = [copia[j], copia[i]];
            return copia;
        });
    };

    const handleRemoveBlock = (i: number) => {
        setBlocks((prev) => prev.filter((_, idx) => idx !== i));
    };

    const handleBlockChange = (i: number, field: keyof LocalBlockState, value: string) => {
        setBlocks((prev) => {
            const updated = [...prev];
            updated[i] = { ...updated[i], [field]: value };
            return updated;
        });
    };

    const resolvedOrder = (submitted?.order as number) ?? initialData?.order ?? 0;

    const hasErrors = state.fields && Object.keys(state.fields).length > 0;
    const isMaxBlocksReached = blocks.length >= MAX_BLOQUES_SECCION;

    // Sección tal como quedaría, para la vista previa
    const seccionPreview = {
        title: titulo,
        type: sectionType,
        settings: { ...ajustes, gridColumns: columnas, showTitle, bodyText: cuerpoTexto } as SectionSettings,
        blocks: blocks.map((b) => ({
            ...b,
            productId: b.productId || undefined,
            imagenMovil: b.imagenMovil || undefined,
            botonTexto: b.botonTexto || undefined,
        })) as SectionBlock[],
    };


    return (
        <>
            <form
                key={formKey}
                action={formAction}
                className="space-y-5 max-w-5xl mx-auto text-foreground"
            >
                <input type="hidden" name="blocksData" value={JSON.stringify(blocks)} />
                <input type="hidden" name="isActive" value={String(isActive)} />
                <input type="hidden" name="settings.showTitle" value={String(showTitle)} />
                <input type="hidden" name="settingsData" value={JSON.stringify(ajustes)} />

                {/* ── Banner de errores globales ── */}
                {hasErrors && (
                    <div className="flex items-start gap-3 bg-destructive/10 border border-destructive/30 rounded-lg px-4 py-3">
                        <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-destructive">
                                {state.error ?? "Hay campos con errores"}
                            </p>
                            <p className="text-xs text-destructive/80 mt-0.5">
                                Revisa los campos marcados a continuación y vuelve a intentarlo.
                            </p>
                        </div>
                    </div>
                )}

                {/* ── Barra superior de acciones ── */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-border">
                    <div className="flex items-center gap-3">
                        <Button
                            asChild
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 bg-background hover:bg-muted/40"
                        >
                            <Link href="/admin/sections">
                                <ArrowLeft className="w-4 h-4" />
                            </Link>
                        </Button>
                        <div>
                            <h2 className="text-base font-bold text-foreground">{titleLabel}</h2>
                            {subtitleLabel.trim() && (
                                <p className="text-xs text-muted-foreground">{subtitleLabel}</p>
                            )}
                        </div>
                    </div>
                    <Button
                        type="submit"
                        disabled={isPending}
                        className="flex items-center gap-2 font-semibold"
                    >
                        <Save className="w-4 h-4" />
                        {isPending ? "Procesando..." : isEditMode ? "Guardar Cambios" : "Crear Sección"}
                    </Button>
                </div>

                {/* ── Layout principal ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                    {/* Columna principal */}
                    <div className="md:col-span-2 space-y-5">

                        {/* Card: Identificación */}
                        <Card className="rounded-xl border-border shadow-none">
                            <CardHeader className="py-4 border-b border-border mb-4">
                                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Identificación
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Field
                                    label="Título de la sección"
                                    required
                                    error={state.fields?.title}
                                    hint="Es el encabezado que ven los clientes. Puedes ocultarlo con el interruptor de abajo."
                                >
                                    <Input
                                        name="title"
                                        value={titulo}
                                        onChange={(e) => setTitulo(e.target.value)}
                                        disabled={isPending}
                                        placeholder="Ej: Categorías populares — Verano 2025"
                                        className={`h-10 text-sm bg-background/50 rounded-sm focus-visible:ring-1 focus-visible:ring-primary ${state.fields?.title ? "border-destructive/60 focus-visible:ring-destructive" : "border-border/40"}`}
                                    />
                                </Field>

                                {/* Control de visibilidad del título */}
                                <div className="flex items-center justify-between rounded-lg px-3.5 py-3 border border-border bg-muted/10">
                                    <div className="space-y-0.5">
                                        <p className="text-sm font-semibold text-foreground">
                                            Mostrar Título en la Tienda
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {showTitle
                                                ? "El título será visible como encabezado en la página principal."
                                                : "El título será invisible para los clientes."}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={showTitle}
                                        onCheckedChange={setShowTitle}
                                        disabled={isPending}
                                    />
                                </div>

                                <div className="flex items-start gap-2.5 bg-muted/30 border border-border rounded-lg px-3.5 py-3">
                                    <Info className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                                    <div className="text-xs text-muted-foreground leading-relaxed">
                                        {isEditMode
                                            ? <p>El slug <span className="font-mono font-semibold text-foreground">{initialData?.slug}</span> es inmutable tras la creación.</p>
                                            : <p>El slug identificador se genera automáticamente en el servidor desde el título (kebab-case).</p>
                                        }
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Card: Configuración estructural */}
                        <Card className="rounded-xl border-border shadow-none">
                            <CardHeader className="py-4 border-b border-border mb-4">
                                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Configuración Estructural
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Field
                                        label="Tipo de Sección"
                                        required
                                        error={state.fields?.type}
                                        hint={SECTION_TYPE_DESCRIPTIONS[sectionType]}
                                    >
                                        {isEditMode && (
                                            <input type="hidden" name="type" value={sectionType} />
                                        )}
                                        <select
                                            name={isEditMode ? undefined : "type"}
                                            value={sectionType}
                                            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                                                setSectionType(e.target.value as SectionType)
                                            }
                                            disabled={isEditMode || isPending}
                                            className="w-full bg-background border border-input rounded-sm h-10 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60 transition-colors"
                                        >
                                            {Object.entries(SECTION_TYPE_LABELS).map(([value, label]) => (
                                                <option key={value} value={value}>{label}</option>
                                            ))}
                                        </select>
                                    </Field>

                                    {sectionType !== "rich_text" && (
                                        <Field
                                            label="Columnas en computadora"
                                            error={state.fields?.["settings.gridColumns"]}
                                            hint="Cuántos bloques por fila en pantallas grandes."
                                        >
                                            <input type="hidden" name="settings.gridColumns" value={columnas} />
                                            <div className="flex gap-1">
                                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                                    <button
                                                        key={n}
                                                        type="button"
                                                        disabled={isPending}
                                                        onClick={() => setColumnas(n)}
                                                        className={cn(
                                                            "h-10 flex-1 rounded-md border text-sm font-semibold transition-colors",
                                                            columnas === n
                                                                ? "border-foreground bg-foreground text-background"
                                                                : "border-border bg-background hover:bg-muted/40"
                                                        )}
                                                    >
                                                        {n}
                                                    </button>
                                                ))}
                                            </div>
                                        </Field>
                                    )}
                                </div>

                                {sectionType === "rich_text" && (
                                    <Field
                                        label="Texto"
                                        required
                                        error={state.fields?.["settings.bodyText"]}
                                        hint="Selecciona texto y usa los botones para darle formato."
                                    >
                                        <input type="hidden" name="settings.bodyText" value={cuerpoTexto} />
                                        <EditorTextoSimple valor={cuerpoTexto} onChange={setCuerpoTexto} disabled={isPending} />
                                    </Field>
                                )}
                            </CardContent>
                        </Card>

                        <PresentacionSeccion
                            tipo={sectionType}
                            ajustes={ajustes}
                            onChange={(cambios) => setAjustes((prev) => ({ ...prev, ...cambios }))}
                            disabled={isPending}
                        />
                    </div>

                    {/* Columna lateral */}
                    <div className="space-y-5">

                        {/* Card: Publicación */}
                        <Card className="rounded-xl border-border shadow-none">
                            <CardHeader className="py-4 border-b border-border mb-4">
                                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Publicación
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between rounded-lg px-3.5 py-3 border border-border bg-muted/10">
                                    <div className="space-y-0.5">
                                        <p className="text-sm font-semibold text-foreground">
                                            {isActive ? "Activa (Visible)" : "Oculta al público"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {isActive ? "Se muestra en la tienda" : "No aparece"}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={isActive}
                                        onCheckedChange={setIsActive}
                                        disabled={isPending}
                                    />
                                </div>

                                <Field
                                    label="Orden de Prioridad"
                                    error={state.fields?.order}
                                    hint="Menor número = aparece primero. Usa 0 por defecto."
                                >
                                    <Input
                                        type="number"
                                        name="order"
                                        defaultValue={resolvedOrder}
                                        disabled={isPending}
                                        min={0}
                                        className="h-10 text-sm bg-background/50 border-border/40 rounded-sm"
                                    />
                                </Field>
                            </CardContent>
                        </Card>

                        {/* Card: Resumen */}
                        {isEditMode && initialData && (
                            <Card className="rounded-xl border-border bg-background shadow-none">
                                <CardHeader className="py-4 border-b border-border mb-3">
                                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        Resumen
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Slug</span>
                                        <span className="font-mono text-foreground truncate max-w-[150px]">{initialData.slug}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Bloques</span>
                                        <span className="font-semibold text-foreground">{blocks.length} / {MAX_BLOQUES_SECCION}</span>
                                    </div>
                                    {initialData.updatedAt && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Actualizado</span>
                                            <span className="text-foreground">
                                                {new Date(initialData.updatedAt).toLocaleDateString("es-PE", {
                                                    day: "2-digit", month: "short", year: "numeric"
                                                })}
                                            </span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* ── Bloques de contenido ── */}
                {sectionType !== "rich_text" && (
                    <Card className="rounded-xl border-border shadow-none">
                        <CardHeader className="py-4 border-b border-border mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 space-y-0">
                            <div className="space-y-1">
                                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Bloques de Contenido
                                </CardTitle>
                                {/* 👈 Nueva indicación de tamaño añadida aquí */}
                                <p className="text-xs text-muted-foreground/80">
                                    Usa imágenes con la misma proporción elegida en &quot;Presentación&quot; (p. ej. panorámica 27:9 → 2700 × 900 px; cuadrada → 1200 × 1200 px).
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={isMaxBlocksReached || isPending}
                                onClick={handleAddBlock}
                                className="flex items-center gap-1.5 border border-border text-xs h-8 rounded-sm font-semibold bg-muted/40 hover:bg-muted/80 disabled:opacity-40"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Añadir bloque
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {state.fields?.blocks && (
                                <p className="flex items-center gap-1 text-xs text-destructive font-medium bg-destructive/5 p-2 rounded border border-destructive/20">
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                    {state.fields.blocks}
                                </p>
                            )}

                            {isMaxBlocksReached && (
                                <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-3 rounded-lg text-xs font-medium">
                                    <Info className="w-4 h-4 shrink-0" />
                                    Se alcanzó el límite de {MAX_BLOQUES_SECCION} bloques por sección.
                                </div>
                            )}

                            {blocks.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 gap-2 border border-dashed border-border rounded-lg">
                                    <p className="text-xs font-medium text-muted-foreground/60">
                                        Sin bloques aún.
                                    </p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        disabled={isPending}
                                        onClick={handleAddBlock}
                                        className="text-xs text-primary underline underline-offset-2 hover:no-underline h-auto p-0"
                                    >
                                        Añadir el primer bloque
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {blocks.map((block, index) => {
                                        const blockError = state.fields?.[`blocks.${index}`];

                                        return (
                                            <div
                                                key={index}
                                                className={`border rounded-lg p-4 bg-muted/10 hover:bg-muted/20 transition-colors ${blockError ? "border-destructive/40 bg-destructive/5" : "border-border"
                                                    }`}
                                            >
                                                {/* Cabecera del bloque */}
                                                <div className="flex items-center justify-between mb-3 border-b border-border/40 pb-2">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                                            Bloque #{index + 1}
                                                        </span>
                                                        {blockError && (
                                                            <span className="flex items-center gap-1 text-[11px] text-destructive font-medium">
                                                                <AlertCircle className="w-3 h-3" /> {blockError}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-0.5">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        disabled={isPending || index === 0}
                                                        onClick={() => moverBloque(index, -1)}
                                                        className="h-7 w-7 text-muted-foreground"
                                                        title="Subir"
                                                    >
                                                        <ArrowUp className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        disabled={isPending || index === blocks.length - 1}
                                                        onClick={() => moverBloque(index, 1)}
                                                        className="h-7 w-7 text-muted-foreground"
                                                        title="Bajar"
                                                    >
                                                        <ArrowDown className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        disabled={isPending}
                                                        onClick={() => handleRemoveBlock(index)}
                                                        className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                    </div>
                                                </div>

                                                {/* Distribución visual: Imagen al inicio */}
                                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">

                                                    {/* 1. Selector de Imagen al Inicio (Izquierda) */}
                                                    <div className="sm:col-span-3">
                                                        <div className="flex flex-col gap-2">
                                                            {block.imageUrl && (
                                                                <div className="relative w-full aspect-[3/1] rounded-md overflow-hidden border border-border bg-background">
                                                                    <Image
                                                                        src={block.imageUrl}
                                                                        alt="Preview"
                                                                        className="w-full h-full object-contain"
                                                                        fill
                                                                        unoptimized
                                                                    />
                                                                </div>
                                                            )}
                                                            <MediaPicker
                                                                kind="image"
                                                                folder="sections"
                                                                max={1}
                                                                value={block.imageUrl ? [block.imageUrl] : []}
                                                                onChange={(urls) => handleBlockChange(index, "imageUrl", urls[0] ?? "")}
                                                                title="Imagen del bloque"
                                                                trigger={
                                                                    <Button type="button" variant="outline" size="sm">
                                                                        {block.imageUrl ? "Cambiar imagen" : "Seleccionar imagen"}
                                                                    </Button>
                                                                }
                                                            />
                                                            <MediaPicker
                                                                kind="image"
                                                                folder="sections"
                                                                max={1}
                                                                value={block.imagenMovil ? [block.imagenMovil] : []}
                                                                onChange={(urls) => handleBlockChange(index, "imagenMovil", urls[0] ?? "")}
                                                                title="Imagen para celular"
                                                                trigger={
                                                                    <Button type="button" variant="ghost" size="sm" className="h-7 text-[11px] text-muted-foreground">
                                                                        {block.imagenMovil ? "Cambiar imagen de celular" : "+ Imagen para celular (opcional)"}
                                                                    </Button>
                                                                }
                                                            />
                                                            {block.imagenMovil && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleBlockChange(index, "imagenMovil", "")}
                                                                    className="text-left text-[11px] text-muted-foreground underline-offset-2 hover:underline"
                                                                >
                                                                    Quitar imagen de celular
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* 2. Inputs de Configuración y Textos (Derecha) */}
                                                    <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">

                                                        {/* Campos de Texto */}
                                                        <div className="flex flex-col gap-2">
                                                            <Input
                                                                value={block.title}
                                                                disabled={isPending}
                                                                onChange={(e: ChangeEvent<HTMLInputElement>) => handleBlockChange(index, "title", e.target.value)}
                                                                placeholder="Título del bloque"
                                                                className="h-9 text-xs bg-background border-border/40 rounded-sm"
                                                            />
                                                            <Input
                                                                value={block.subtitle}
                                                                disabled={isPending}
                                                                onChange={(e: ChangeEvent<HTMLInputElement>) => handleBlockChange(index, "subtitle", e.target.value)}
                                                                placeholder="Subtítulo o descripción corta"
                                                                className="h-9 text-xs bg-background border-border/40 rounded-sm"
                                                            />
                                                        </div>

                                                        {/* Campos de Enlace e IDs */}
                                                        <div className="flex flex-col gap-2">
                                                            <Input
                                                                value={block.linkTo}
                                                                disabled={isPending}
                                                                onChange={(e: ChangeEvent<HTMLInputElement>) => handleBlockChange(index, "linkTo", e.target.value)}
                                                                placeholder="Enlace al hacer clic — /catalogo/iphone"
                                                                className="h-9 text-xs bg-background border-border/40 rounded-sm"
                                                            />
                                                            <Input
                                                                value={block.botonTexto}
                                                                disabled={isPending}
                                                                maxLength={40}
                                                                onChange={(e: ChangeEvent<HTMLInputElement>) => handleBlockChange(index, "botonTexto", e.target.value)}
                                                                placeholder="Texto del botón (opcional) — Comprar ahora"
                                                                className="h-9 text-xs bg-background border-border/40 rounded-sm"
                                                            />

                                                            {/* Input con Buscador de Productos Integrado */}
                                                            {(sectionType === "product_grid" || sectionType === "featured_collections") && (
                                                                <div className="flex items-center gap-1.5">
                                                                    <Input
                                                                        value={block.productId}
                                                                        disabled={isPending}
                                                                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleBlockChange(index, "productId", e.target.value)}
                                                                        placeholder={sectionType === "product_grid" ? "ObjectId del producto" : "ID producto (opcional)"}
                                                                        className="h-9 text-xs bg-background border-border/40 rounded-sm font-mono flex-1"
                                                                    />
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="icon"
                                                                        className="h-9 w-9 shrink-0"
                                                                        onClick={() => openProductSearch(index)}
                                                                        disabled={isPending}
                                                                        title="Buscar Producto y Auto-completar Enlace"
                                                                    >
                                                                        <Search className="w-4 h-4 text-muted-foreground" />
                                                                    </Button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {blocks.length > 0 && (
                                <p className="text-right text-xs text-muted-foreground mt-2">
                                    {blocks.length} / {MAX_BLOQUES_SECCION} bloque{blocks.length !== 1 ? "s" : ""}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* ── Vista previa ── */}
                <Card className="rounded-xl border-border shadow-none overflow-hidden">
                    <CardHeader className="py-4 border-b border-border">
                        <CardTitle className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            <Eye className="w-3.5 h-3.5" /> Vista previa
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Así se verá en la portada (vista de computadora). Se actualiza mientras editas.
                        </p>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="bg-white">
                            {sectionType === "image_gallery" ? (
                                <p className="p-6 text-center text-xs text-muted-foreground">
                                    Esta galería se muestra en la sección &quot;Ubicación&quot; de la portada.
                                </p>
                            ) : (
                                <SectionRenderer section={seccionPreview} productosPreview={productosPreview} />
                            )}
                        </div>
                    </CardContent>
                </Card>
            </form>

            {/* ── MODAL GLOBAL DE BÚSQUEDA DE PRODUCTOS ── */}
            <Dialog open={isProductModalOpen} onOpenChange={setIsProductModalOpen}>
                <DialogContent className="max-w-2xl p-0 overflow-hidden border border-border bg-background">
                    <DialogHeader className="p-6 pb-0">
                        <DialogTitle className="text-base font-semibold text-foreground">
                            Buscar Producto a Vincular
                        </DialogTitle>
                        <div className="relative mt-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Escribe el nombre del producto..."
                                className="h-10 pl-10 bg-muted/50 border-border"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} // Evita submit accidental
                            />
                        </div>
                    </DialogHeader>

                    <div className="h-[50vh] overflow-y-auto p-6 space-y-1">
                        {loadingSearch ? (
                            <div className="h-full flex items-center justify-center">
                                <Loader2 className="animate-spin w-5 h-5 text-muted-foreground" />
                            </div>
                        ) : searchResults.length > 0 ? (
                            searchResults.map((p) => {
                                // Verificar si este producto es el actualmente seleccionado en el bloque activo
                                const isCurrentlySelected = activeBlockIndex !== null && blocks[activeBlockIndex]?.productId === p._id;
                                
                                return (
                                    <div
                                        key={p._id}
                                        onClick={() => handleSelectProduct(p)}
                                        className={cn(
                                            "flex items-center gap-4 p-2 transition-colors cursor-pointer border-b border-border last:border-0 rounded-md",
                                            isCurrentlySelected ? "bg-muted" : "hover:bg-muted/50"
                                        )}
                                    >
                                        <div className="relative w-10 h-10 border rounded bg-background shrink-0">
                                            <Image 
                                                src={p.imagenes?.[0] || "/placeholder.png"} 
                                                alt={p.nombre} 
                                                fill 
                                                className="object-contain p-1" 
                                                unoptimized 
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-xs font-medium text-foreground">{p.nombre}</p>
                                            <p className="text-xs text-muted-foreground">S/ {p.precio.toFixed(2)}</p>
                                        </div>
                                        {isCurrentlySelected && <CheckCircle2 className="w-4 h-4 text-primary" />}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                                {searchTerm.length >= 2 ? "No se encontraron productos" : "Escribe al menos 2 letras para buscar"}
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t border-border flex justify-end">
                        <Button 
                            type="button" 
                            onClick={() => setIsProductModalOpen(false)} 
                            size="sm" 
                            variant="outline" 
                            className="px-6 h-8 text-xs"
                        >
                            Cerrar
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
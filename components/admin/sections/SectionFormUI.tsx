// File: frontend/components/admin/sections/SectionFormUI.tsx
//
// Formulario de secciones de la portada. Orden: tipo → encabezado → contenido
// (bloques o texto) → presentación → vista previa. Barra fija de guardar abajo,
// igual que en el formulario de productos.

"use client";

import { useState, ChangeEvent, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
    AlertCircle,
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    Eye,
    FileText,
    Image as ImageIcon,
    LayoutGrid,
    Loader2,
    MapPin,
    Package,
    Plus,
    Save,
    Search,
    Trash2,
    X,
    type LucideIcon,
} from "lucide-react";
import {
    SectionResponse,
    SectionType,
    SectionBlock,
    SectionSettings,
    MAX_BLOQUES_SECCION,
} from "@/src/schemas/section.schema";
import { FormActionState } from "@/actions/section-action";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminCardWrapper } from "@/src/components/admin/layout/admin-card-wrapper";
import { MediaPicker } from "@/src/modules/media";
import { cn } from "@/lib/utils";
import SectionRenderer, { type ProductoVistaPrevia } from "@/components/home/sections/SectionRenderer";
import PresentacionSeccion, { type AjustesPresentacion } from "./PresentacionSeccion";
import EditorTextoSimple from "./EditorTextoSimple";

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
    slug?: string;
}

interface SectionFormUIProps {
    formAction: (payload: FormData) => void;
    state: FormActionState;
    isPending: boolean;
    initialData?: SectionResponse;
    /** Se mantienen por compatibilidad con las páginas de crear/editar */
    titleLabel?: string;
    subtitleLabel?: string;
}

const TIPOS: Array<{ valor: SectionType; nombre: string; descripcion: string; icono: LucideIcon }> = [
    { valor: "featured_collections", nombre: "Imágenes con enlace", descripcion: "Banners o categorías destacadas", icono: ImageIcon },
    { valor: "product_grid", nombre: "Productos", descripcion: "Productos del catálogo en cuadrícula", icono: LayoutGrid },
    { valor: "rich_text", nombre: "Texto", descripcion: "Un bloque de texto con formato", icono: FileText },
    { valor: "image_gallery", nombre: "Fotos de la tienda", descripcion: "Galería de la sección Ubicación", icono: MapPin },
];

const LABEL = "text-xs font-semibold text-zinc-700";
const INPUT = "h-8 text-xs";
const TITULO_CARD = "text-xs font-semibold uppercase tracking-wider text-zinc-700";

function Campo({
    id,
    label,
    requerido,
    error,
    ayuda,
    children,
}: {
    id?: string;
    label: string;
    requerido?: boolean;
    error?: string;
    ayuda?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <Label htmlFor={id} className={LABEL}>
                {label} {requerido && <span className="text-rose-600">*</span>}
            </Label>
            {children}
            {error ? (
                <p className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
                    <AlertCircle className="h-3 w-3 shrink-0" /> {error}
                </p>
            ) : (
                ayuda && <p className="text-[11px] text-zinc-400">{ayuda}</p>
            )}
        </div>
    );
}

export default function SectionFormUI({ formAction, state, isPending, initialData }: SectionFormUIProps) {
    const router = useRouter();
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
                productId: typeof b.productId === "object" && b.productId ? b.productId._id : (b.productId ?? ""),
            })) ?? []
        );
    };

    const settingsOrigen = (submitted?.settings ?? initialData?.settings ?? {}) as Partial<SectionSettings>;
    const resolverAjustes = (): AjustesPresentacion => {
        const a: AjustesPresentacion = {};
        for (const k of CLAVES_PRESENTACION) {
            const v = settingsOrigen[k];
            if (v !== undefined && v !== null) (a as Record<string, unknown>)[k] = v;
        }
        return a;
    };

    const [blocks, setBlocks] = useState<LocalBlockState[]>(resolveBlocks);
    const [sectionType, setSectionType] = useState<SectionType>(
        (submitted?.type as SectionType) ?? (initialData?.type as SectionType) ?? "featured_collections"
    );
    const [isActive, setIsActive] = useState<boolean>(
        submitted?.isActive !== undefined ? Boolean(submitted.isActive) : (initialData?.isActive ?? true)
    );
    const [showTitle, setShowTitle] = useState<boolean>(
        submitted?.settings?.showTitle !== undefined
            ? Boolean(submitted.settings.showTitle)
            : (initialData?.settings?.showTitle ?? true)
    );
    const [ajustes, setAjustes] = useState<AjustesPresentacion>(resolverAjustes);
    const [titulo, setTitulo] = useState<string>((submitted?.title as string) ?? initialData?.title ?? "");
    const [columnas, setColumnas] = useState<number>(Math.min(6, Number(settingsOrigen.gridColumns) || 4));
    const [cuerpoTexto, setCuerpoTexto] = useState<string>(settingsOrigen.bodyText ?? "");
    const [orden, setOrden] = useState<number>((submitted?.order as number) ?? initialData?.order ?? 0);

    // Nombre/imagen de los productos (los guardados vienen poblados; los nuevos, de la búsqueda)
    const [productos, setProductos] = useState<Record<string, ProductoVistaPrevia>>(() => {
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

    // Búsqueda de productos
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [loadingSearch, setLoadingSearch] = useState(false);
    const [searchResults, setSearchResults] = useState<ProductSearchResult[]>([]);

    // Si el guardado vuelve con errores, se restaura lo que el usuario había escrito
    useEffect(() => {
        if (state.fields && !state.ok) {
            errorCountRef.current += 1;
            setFormKey(errorCountRef.current);
            setBlocks(resolveBlocks());
            setSectionType((submitted?.type as SectionType) ?? (initialData?.type as SectionType) ?? "featured_collections");
            setIsActive(submitted?.isActive !== undefined ? Boolean(submitted.isActive) : (initialData?.isActive ?? true));
            setShowTitle(
                submitted?.settings?.showTitle !== undefined
                    ? Boolean(submitted.settings.showTitle)
                    : (initialData?.settings?.showTitle ?? true)
            );
            setAjustes(resolverAjustes());
            setTitulo((submitted?.title as string) ?? initialData?.title ?? "");
            setColumnas(Math.min(6, Number(settingsOrigen.gridColumns) || 4));
            setCuerpoTexto(settingsOrigen.bodyText ?? "");
            setOrden((submitted?.order as number) ?? initialData?.order ?? 0);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state]);

    const handleSearch = useCallback(async (query: string) => {
        if (query.trim().length < 2) {
            setSearchResults([]);
            return;
        }
        setLoadingSearch(true);
        try {
            const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            setSearchResults(Array.isArray(data) ? data : data.products || []);
        } catch {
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
            setProductos((prev) => ({
                ...prev,
                [product._id]: { nombre: product.nombre, imagen: product.imagenes?.[0], precio: product.precio },
            }));
            setBlocks((prev) => {
                const updated = [...prev];
                updated[activeBlockIndex] = {
                    ...updated[activeBlockIndex],
                    productId: product._id,
                    linkTo: product.slug ? `/productos/${product.slug}` : updated[activeBlockIndex].linkTo,
                };
                return updated;
            });
        }
        setIsProductModalOpen(false);
    };

    const agregarBloque = () => {
        if (blocks.length >= MAX_BLOQUES_SECCION) return;
        setBlocks((prev) => [...prev, { ...BLOQUE_VACIO }]);
    };

    /** Productos: agrega el bloque y abre directamente el buscador */
    const agregarProducto = () => {
        if (blocks.length >= MAX_BLOQUES_SECCION) return;
        setBlocks((prev) => [...prev, { ...BLOQUE_VACIO }]);
        openProductSearch(blocks.length);
    };

    const quitarBloque = (i: number) => setBlocks((prev) => prev.filter((_, idx) => idx !== i));

    const moverBloque = (i: number, delta: -1 | 1) =>
        setBlocks((prev) => {
            const j = i + delta;
            if (j < 0 || j >= prev.length) return prev;
            const copia = [...prev];
            [copia[i], copia[j]] = [copia[j], copia[i]];
            return copia;
        });

    const cambiarBloque = (i: number, field: keyof LocalBlockState, value: string) =>
        setBlocks((prev) => {
            const updated = [...prev];
            updated[i] = { ...updated[i], [field]: value };
            return updated;
        });

    const hasErrors = state.fields && Object.keys(state.fields).length > 0;
    const isMaxBlocksReached = blocks.length >= MAX_BLOQUES_SECCION;
    const conBloques = sectionType !== "rich_text";
    const esProductos = sectionType === "product_grid";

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
            <form key={formKey} action={formAction} noValidate className="w-full space-y-3 pb-20">
                <input type="hidden" name="blocksData" value={JSON.stringify(blocks)} />
                <input type="hidden" name="isActive" value={String(isActive)} />
                <input type="hidden" name="settings.showTitle" value={String(showTitle)} />
                <input type="hidden" name="settingsData" value={JSON.stringify(ajustes)} />
                <input type="hidden" name="settings.gridColumns" value={columnas} />
                <input type="hidden" name="settings.bodyText" value={cuerpoTexto} />
                <input type="hidden" name="type" value={sectionType} />
                <input type="hidden" name="order" value={orden} />

                {hasErrors && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        <div>
                            <p className="text-xs font-semibold text-rose-700">{state.error ?? "Hay campos con errores"}</p>
                            {state.fields?.blocks && <p className="mt-0.5 text-[11px] text-rose-600">{state.fields.blocks}</p>}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-12">
                    {/* ── Columna principal ── */}
                    <div className="space-y-3 lg:col-span-8">
                        {/* 1. Tipo */}
                        <AdminCardWrapper padding="default">
                            <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-3">
                                <h3 className={TITULO_CARD}>Tipo de sección</h3>
                                {isEditMode && <span className="text-[11px] text-zinc-400">No se puede cambiar después de crearla</span>}
                            </div>
                            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                                {TIPOS.map(({ valor, nombre, descripcion, icono: Icono }) => {
                                    const activo = sectionType === valor;
                                    const bloqueado = isEditMode && !activo;
                                    return (
                                        <button
                                            key={valor}
                                            type="button"
                                            disabled={isPending || bloqueado}
                                            onClick={() => setSectionType(valor)}
                                            className={cn(
                                                "flex flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition-all",
                                                activo ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-white hover:border-zinc-400",
                                                bloqueado && "cursor-not-allowed opacity-40 hover:border-zinc-200"
                                            )}
                                        >
                                            <Icono className={cn("h-4 w-4", activo ? "text-white" : "text-zinc-500")} />
                                            <span className="text-xs font-semibold">{nombre}</span>
                                            <span className={cn("text-[11px] leading-snug", activo ? "text-white/70" : "text-zinc-400")}>
                                                {descripcion}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </AdminCardWrapper>

                        {/* 2. Encabezado */}
                        <AdminCardWrapper padding="default">
                            <h3 className={cn(TITULO_CARD, "mb-3 border-b border-zinc-100 pb-3")}>Encabezado</h3>
                            <div className="space-y-3">
                                <Campo id="title" label="Título" requerido error={state.fields?.title}>
                                    <Input
                                        id="title"
                                        name="title"
                                        value={titulo}
                                        onChange={(e) => setTitulo(e.target.value)}
                                        disabled={isPending}
                                        placeholder="Ej.: Lo nuevo de iPhone"
                                        className={cn(INPUT, state.fields?.title && "border-rose-300")}
                                    />
                                </Campo>
                                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50/50 px-3 py-2.5">
                                    <span>
                                        <span className="block text-xs font-semibold text-zinc-800">Mostrar el título en la tienda</span>
                                        <span className="block text-[11px] text-zinc-500">
                                            {showTitle ? "Se ve como encabezado de la sección." : "Solo se usa para identificarla en el panel."}
                                        </span>
                                    </span>
                                    <Switch checked={showTitle} onCheckedChange={setShowTitle} disabled={isPending} />
                                </label>
                            </div>
                        </AdminCardWrapper>

                        {/* 3. Contenido */}
                        {sectionType === "rich_text" ? (
                            <AdminCardWrapper padding="default">
                                <h3 className={cn(TITULO_CARD, "mb-3 border-b border-zinc-100 pb-3")}>Texto</h3>
                                <Campo
                                    label="Contenido"
                                    requerido
                                    error={state.fields?.["settings.bodyText"]}
                                    ayuda="Selecciona una parte del texto y usa los botones para darle formato."
                                >
                                    <EditorTextoSimple valor={cuerpoTexto} onChange={setCuerpoTexto} disabled={isPending} />
                                </Campo>
                            </AdminCardWrapper>
                        ) : (
                            <AdminCardWrapper padding="default">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                                    <div>
                                        <h3 className={TITULO_CARD}>
                                            {esProductos ? "Productos" : "Imágenes"}{" "}
                                            <span className="font-normal normal-case tracking-normal text-zinc-400">
                                                ({blocks.length}/{MAX_BLOQUES_SECCION})
                                            </span>
                                        </h3>
                                        {!esProductos && (
                                            <p className="mt-0.5 text-[11px] text-zinc-400">
                                                Usa imágenes con la proporción elegida en &quot;Presentación&quot;.
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex gap-1.5">
                                        <button
                                            type="button"
                                            onClick={esProductos ? agregarProducto : agregarBloque}
                                            disabled={isMaxBlocksReached || isPending}
                                            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-40"
                                        >
                                            <Plus className="h-3.5 w-3.5" /> {esProductos ? "Producto" : "Agregar imagen"}
                                        </button>
                                    </div>
                                </div>

                                {blocks.length === 0 ? (
                                    <button
                                        type="button"
                                        onClick={esProductos ? agregarProducto : agregarBloque}
                                        disabled={isPending}
                                        className="flex w-full flex-col items-center gap-1.5 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/50 p-8 text-center hover:bg-zinc-50"
                                    >
                                        {esProductos ? <Package className="h-6 w-6 text-zinc-400" /> : <ImageIcon className="h-6 w-6 text-zinc-400" />}
                                        <span className="text-xs font-medium text-zinc-600">
                                            {esProductos ? "Agrega el primer producto" : "Agrega la primera imagen"}
                                        </span>
                                    </button>
                                ) : (
                                    <ul className="space-y-2">
                                        {blocks.map((block, index) => {
                                            const error = state.fields?.[`blocks.${index}`];
                                            const producto = block.productId ? productos[block.productId] : undefined;
                                            // En "Productos", un bloque sin imagen se trata como producto (por elegir)
                                            const esBloqueProducto = esProductos && (Boolean(block.productId) || !block.imageUrl);
                                            return (
                                                <li
                                                    key={index}
                                                    className={cn(
                                                        "rounded-lg border bg-white p-3",
                                                        error ? "border-rose-300 bg-rose-50/30" : "border-zinc-200"
                                                    )}
                                                >
                                                    <div className="mb-2.5 flex items-center justify-between">
                                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                                            {index + 1}. {esBloqueProducto ? "Producto" : esProductos ? "Banner" : "Imagen"}
                                                        </span>
                                                        <div className="flex items-center">
                                                            <button type="button" title="Subir" disabled={isPending || index === 0} onClick={() => moverBloque(index, -1)} className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30">
                                                                <ArrowUp className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button type="button" title="Bajar" disabled={isPending || index === blocks.length - 1} onClick={() => moverBloque(index, 1)} className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30">
                                                                <ArrowDown className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button type="button" title="Quitar" disabled={isPending} onClick={() => quitarBloque(index)} className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600">
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    {error && <p className="mb-2 text-[11px] font-medium text-rose-600">{error}</p>}

                                                    {esBloqueProducto ? (
                                                        <div className="flex items-center gap-3">
                                                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                                                                {producto?.imagen && <Image src={producto.imagen} alt="" fill className="object-contain p-1" unoptimized />}
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                {block.productId ? (
                                                                    <>
                                                                        <p className="truncate text-xs font-semibold text-zinc-900">{producto?.nombre ?? "Producto seleccionado"}</p>
                                                                        {producto?.precio !== undefined && <p className="text-[11px] text-zinc-500">S/ {producto.precio.toFixed(2)}</p>}
                                                                    </>
                                                                ) : (
                                                                    <p className="text-xs text-zinc-400">Ningún producto elegido</p>
                                                                )}
                                                            </div>
                                                            <div className="flex shrink-0 flex-col items-end gap-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openProductSearch(index)}
                                                                    disabled={isPending}
                                                                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                                                                >
                                                                    <Search className="h-3.5 w-3.5" /> {block.productId ? "Cambiar" : "Elegir producto"}
                                                                </button>
                                                                {!block.productId && (
                                                                    <MediaPicker
                                                                        kind="image"
                                                                        folder="sections"
                                                                        max={1}
                                                                        value={[]}
                                                                        onChange={(urls) => cambiarBloque(index, "imageUrl", urls[0] ?? "")}
                                                                        title="Banner"
                                                                        trigger={
                                                                            <button type="button" className="text-[11px] text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline">
                                                                                o usar un banner
                                                                            </button>
                                                                        }
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="grid grid-cols-1 gap-3 md:grid-cols-[180px_1fr]">
                                                            <div className="space-y-1.5">
                                                                <MediaPicker
                                                                    kind="image"
                                                                    folder="sections"
                                                                    max={1}
                                                                    value={block.imageUrl ? [block.imageUrl] : []}
                                                                    onChange={(urls) => cambiarBloque(index, "imageUrl", urls[0] ?? "")}
                                                                    title="Imagen"
                                                                    trigger={
                                                                        <button type="button" className="group relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-zinc-300 bg-zinc-50 hover:border-zinc-500">
                                                                            {block.imageUrl ? (
                                                                                <Image src={block.imageUrl} alt="" fill className="object-cover" unoptimized />
                                                                            ) : (
                                                                                <span className="flex flex-col items-center gap-1 text-[11px] font-medium text-zinc-500">
                                                                                    <ImageIcon className="h-5 w-5" /> Elegir imagen
                                                                                </span>
                                                                            )}
                                                                            {block.imageUrl && (
                                                                                <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                                                                                    Cambiar
                                                                                </span>
                                                                            )}
                                                                        </button>
                                                                    }
                                                                />
                                                                <div className="flex items-center justify-between gap-1">
                                                                    <MediaPicker
                                                                        kind="image"
                                                                        folder="sections"
                                                                        max={1}
                                                                        value={block.imagenMovil ? [block.imagenMovil] : []}
                                                                        onChange={(urls) => cambiarBloque(index, "imagenMovil", urls[0] ?? "")}
                                                                        title="Imagen para celular"
                                                                        trigger={
                                                                            <button type="button" className="text-[11px] font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline">
                                                                                {block.imagenMovil ? "✓ Imagen de celular" : "+ Imagen para celular"}
                                                                            </button>
                                                                        }
                                                                    />
                                                                    {block.imagenMovil && (
                                                                        <button type="button" title="Quitar imagen de celular" onClick={() => cambiarBloque(index, "imagenMovil", "")} className="rounded p-0.5 text-zinc-400 hover:text-rose-600">
                                                                            <X className="h-3 w-3" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="grid grid-cols-1 content-start gap-2 sm:grid-cols-2">
                                                                <Input value={block.title} disabled={isPending} onChange={(e: ChangeEvent<HTMLInputElement>) => cambiarBloque(index, "title", e.target.value)} placeholder="Título (opcional)" className={INPUT} />
                                                                <Input value={block.subtitle} disabled={isPending} onChange={(e: ChangeEvent<HTMLInputElement>) => cambiarBloque(index, "subtitle", e.target.value)} placeholder="Texto corto (opcional)" className={INPUT} />
                                                                <Input value={block.linkTo} disabled={isPending} onChange={(e: ChangeEvent<HTMLInputElement>) => cambiarBloque(index, "linkTo", e.target.value)} placeholder="Enlace al hacer clic — /catalogo/iphone" className={INPUT} />
                                                                <Input value={block.botonTexto} disabled={isPending} maxLength={40} onChange={(e: ChangeEvent<HTMLInputElement>) => cambiarBloque(index, "botonTexto", e.target.value)} placeholder="Botón (opcional) — Comprar ahora" className={INPUT} />
                                                            </div>
                                                        </div>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                {sectionType !== "image_gallery" && blocks.length > 0 && (
                                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3">
                                        <span className={LABEL}>Por fila en computadora</span>
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                                <button
                                                    key={n}
                                                    type="button"
                                                    disabled={isPending}
                                                    onClick={() => setColumnas(n)}
                                                    className={cn(
                                                        "h-7 w-7 rounded-md border text-xs font-semibold transition-colors",
                                                        columnas === n ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                                                    )}
                                                >
                                                    {n}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </AdminCardWrapper>
                        )}

                        {/* Vista previa */}
                        {sectionType !== "image_gallery" && (
                            <AdminCardWrapper padding="none">
                                <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3">
                                    <h3 className={cn(TITULO_CARD, "flex items-center gap-1.5")}>
                                        <Eye className="h-3.5 w-3.5" /> Vista previa
                                    </h3>
                                    <span className="text-[11px] text-zinc-400">Así se verá en la portada (computadora)</span>
                                </div>
                                <div className="bg-white">
                                    {conBloques && blocks.length === 0 ? (
                                        <p className="p-8 text-center text-xs text-zinc-400">Agrega contenido para ver la vista previa.</p>
                                    ) : (
                                        <SectionRenderer section={seccionPreview} productosPreview={productos} />
                                    )}
                                </div>
                            </AdminCardWrapper>
                        )}
                    </div>

                    {/* ── Columna lateral ── */}
                    <div className="space-y-3 lg:sticky lg:top-4 lg:col-span-4">
                        <AdminCardWrapper padding="default">
                            <h3 className={cn(TITULO_CARD, "mb-3 border-b border-zinc-100 pb-3")}>Publicación</h3>
                            <div className="space-y-3">
                                <label className="flex cursor-pointer items-center justify-between gap-3">
                                    <span>
                                        <span className="block text-xs font-semibold text-zinc-800">{isActive ? "Visible en la tienda" : "Oculta"}</span>
                                        <span className="block text-[11px] text-zinc-500">
                                            {isActive ? "Los clientes la ven en la portada." : "Solo la ves tú en el panel."}
                                        </span>
                                    </span>
                                    <Switch checked={isActive} onCheckedChange={setIsActive} disabled={isPending} />
                                </label>
                                <Campo id="order" label="Posición en la portada" error={state.fields?.order} ayuda="Menor número = más arriba.">
                                    <Input
                                        id="order"
                                        type="number"
                                        min={0}
                                        value={orden}
                                        onChange={(e) => setOrden(Math.max(0, Number(e.target.value) || 0))}
                                        disabled={isPending}
                                        className={cn(INPUT, "w-24")}
                                    />
                                </Campo>
                            </div>
                        </AdminCardWrapper>

                        <PresentacionSeccion
                            tipo={sectionType}
                            ajustes={ajustes}
                            onChange={(cambios) => setAjustes((prev) => ({ ...prev, ...cambios }))}
                            disabled={isPending}
                        />
                    </div>
                </div>

                {/* ── Barra fija de acciones (igual que productos) ── */}
                <div className="fixed inset-x-0 bottom-0 z-40 border-t border-indigo-100 bg-gradient-to-r from-white via-indigo-50/20 to-white px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] backdrop-blur-md">
                    <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3">
                        <span className="hidden truncate text-xs font-medium text-slate-600 sm:block">
                            {isEditMode ? `Editando: ${initialData?.title}` : "Nueva sección"}
                        </span>
                        <div className="ml-auto flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => router.push("/admin/sections")}
                                disabled={isPending}
                                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                            >
                                {isEditMode ? "Volver" : "Cancelar"}
                            </button>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-500 hover:to-teal-500 hover:shadow-emerald-600/30 disabled:opacity-50"
                            >
                                {isPending ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> <span>Guardando...</span>
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-3.5 w-3.5" /> <span>{isEditMode ? "Guardar Cambios" : "Crear Sección"}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>

            {/* ── Buscador de productos ── */}
            <Dialog open={isProductModalOpen} onOpenChange={setIsProductModalOpen}>
                <DialogContent className="max-w-xl overflow-hidden p-0">
                    <DialogHeader className="p-5 pb-0">
                        <DialogTitle className="text-sm font-semibold">Elegir producto</DialogTitle>
                        <div className="relative mt-3">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                            <Input
                                autoFocus
                                placeholder="Busca por nombre… ej.: iPhone 17"
                                className="h-9 pl-9 text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                            />
                        </div>
                    </DialogHeader>
                    <div className="h-[50vh] space-y-0.5 overflow-y-auto p-5">
                        {loadingSearch ? (
                            <div className="flex h-full items-center justify-center">
                                <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
                            </div>
                        ) : searchResults.length > 0 ? (
                            searchResults.map((p) => {
                                const elegido = activeBlockIndex !== null && blocks[activeBlockIndex]?.productId === p._id;
                                return (
                                    <button
                                        type="button"
                                        key={p._id}
                                        onClick={() => handleSelectProduct(p)}
                                        className={cn(
                                            "flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors",
                                            elegido ? "bg-zinc-100" : "hover:bg-zinc-50"
                                        )}
                                    >
                                        <div className="relative h-10 w-10 shrink-0 rounded border border-zinc-200 bg-white">
                                            {p.imagenes?.[0] && <Image src={p.imagenes[0]} alt="" fill className="object-contain p-1" unoptimized />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-medium text-zinc-900">{p.nombre}</p>
                                            <p className="text-[11px] text-zinc-500">S/ {p.precio.toFixed(2)}</p>
                                        </div>
                                        {elegido && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                                {searchTerm.length >= 2 ? "No se encontraron productos" : "Escribe al menos 2 letras para buscar"}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

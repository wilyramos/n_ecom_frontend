// File: frontend/components/home/sections/SectionRenderer.tsx
//
// Dibuja una sección de la portada según sus ajustes de presentación. Lo usan la tienda
// (HomepageSections2) y la vista previa del admin, así lo que se ve al editar es lo que sale.
// Sin ajuste = aspecto de siempre.

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductRef, SectionBlock, SectionResponse } from "@/src/schemas/section.schema";
import ProductCard from "@/components/home/product/ProductCard";
import type { TApiProduct } from "@/src/schemas";

/** Datos mínimos para mostrar un producto en la vista previa del admin (bloques aún sin guardar) */
export interface ProductoVistaPrevia {
    nombre: string;
    imagen?: string;
    precio?: number;
}

interface Props {
    section: Pick<SectionResponse, "title" | "type" | "settings" | "blocks"> & { _id?: string };
    /** Solo vista previa: productos elegidos en el admin que todavía no vienen poblados de la API */
    productosPreview?: Record<string, ProductoVistaPrevia>;
}

const ASPECTO: Record<string, string> = {
    "27/9": "aspect-[27/9]",
    "21/9": "aspect-[21/9]",
    "16/9": "aspect-video",
    "4/3": "aspect-[4/3]",
    "1/1": "aspect-square",
    "3/4": "aspect-[3/4]",
};

// Clases completas (Tailwind solo genera las que aparecen literalmente en el código)
const COLS_ESCRITORIO: Record<number, string> = {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-3 lg:grid-cols-4",
    5: "md:grid-cols-3 lg:grid-cols-5",
    6: "md:grid-cols-3 lg:grid-cols-6",
};
const COLS_MOVIL: Record<number, string> = { 1: "grid-cols-1", 2: "grid-cols-2" };
const ANCHO_ITEM_CARRUSEL: Record<number, string> = { 1: "w-[82%]", 2: "w-[46%]" };

const ESPACIADO: Record<string, string> = {
    compacto: "py-2 md:py-3",
    normal: "py-4 md:py-8",
    amplio: "py-8 md:py-14",
};

const valor = <T extends string | number>(v: T | "" | null | undefined, porDefecto: T): T =>
    v === "" || v === null || v === undefined ? porDefecto : v;

function Encabezado({
    titulo,
    subtitulo,
    verTodoTexto,
    verTodoUrl,
    oscuro,
    centrado,
}: {
    titulo?: string;
    subtitulo?: string | null;
    verTodoTexto?: string | null;
    verTodoUrl?: string | null;
    oscuro: boolean;
    centrado: boolean;
}) {
    if (!titulo && !subtitulo) return null;
    return (
        <div className={cn("mb-4 flex items-end justify-between gap-3", centrado && "flex-col items-center text-center")}>
            <div className="min-w-0">
                {titulo && (
                    <h2 className={cn("text-lg font-medium md:text-xl", oscuro ? "text-white" : "text-brand-gris")}>{titulo}</h2>
                )}
                {subtitulo && (
                    <p className={cn("mt-0.5 text-sm", oscuro ? "text-white/70" : "text-brand-gris/80")}>{subtitulo}</p>
                )}
            </div>
            {verTodoUrl && (
                <Link
                    href={verTodoUrl}
                    className={cn(
                        "flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs font-medium transition-colors md:text-sm",
                        oscuro ? "text-white hover:text-white/70" : "text-brand-charcoal hover:text-brand-gris"
                    )}
                >
                    {verTodoTexto || "Ver todo"} <ChevronRight size={14} strokeWidth={2.25} />
                </Link>
            )}
        </div>
    );
}

/** Imagen con texto/botón encima. Si hay imagen para celular, se alterna por tamaño de pantalla. */
function BloqueImagen({
    block,
    aspecto,
    ajuste,
    textoPosicion,
    redondeado,
    sizes,
}: {
    block: SectionBlock;
    aspecto: string;
    ajuste: "cubrir" | "contener";
    textoPosicion: "abajo" | "centro" | "oculto";
    redondeado: boolean;
    sizes: string;
}) {
    const fit = ajuste === "cubrir" ? "object-cover" : "object-contain";
    const conTexto = textoPosicion !== "oculto" && (block.title || block.subtitle || block.botonTexto);

    const contenido = (
        <div className={cn("relative block w-full overflow-hidden bg-muted/20", aspecto, redondeado && "rounded-xl sm:rounded-2xl")}>
            {block.imageUrl && (
                <Image
                    src={block.imageUrl}
                    alt={block.title || "Imagen"}
                    fill
                    sizes={sizes}
                    className={cn(fit, block.imagenMovil && "hidden md:block", "transition-transform duration-500 group-hover:scale-[1.02]")}
                    unoptimized
                />
            )}
            {block.imagenMovil && (
                <Image src={block.imagenMovil} alt={block.title || "Imagen"} fill sizes="100vw" className={cn(fit, "md:hidden")} unoptimized />
            )}

            {conTexto && (
                <div
                    className={cn(
                        "absolute flex flex-col gap-1",
                        textoPosicion === "abajo"
                            ? "inset-x-0 bottom-0 items-start bg-gradient-to-t from-black/60 to-transparent p-3 sm:p-5"
                            : "inset-0 items-center justify-center bg-black/30 p-4 text-center"
                    )}
                >
                    {block.title && (
                        <h3 className="max-w-full truncate text-sm font-bold uppercase tracking-[0.06em] text-white drop-shadow-md sm:text-lg">
                            {block.title}
                        </h3>
                    )}
                    {block.subtitle && (
                        <p className="line-clamp-2 text-[11px] font-medium text-white/90 drop-shadow-md sm:text-sm">{block.subtitle}</p>
                    )}
                    {block.botonTexto && (
                        <span className="mt-1.5 inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-brand-black shadow-sm sm:text-sm">
                            {block.botonTexto}
                        </span>
                    )}
                </div>
            )}
        </div>
    );

    return block.linkTo ? (
        <Link href={block.linkTo} className={cn("group block outline-none focus-visible:ring-2 focus-visible:ring-action-cta", redondeado && "rounded-xl sm:rounded-2xl")}>
            {contenido}
        </Link>
    ) : (
        contenido
    );
}

function TarjetaProducto({ block, preview }: { block: SectionBlock; preview?: Record<string, ProductoVistaPrevia> }) {
    const producto =
        typeof block.productId === "object" && block.productId !== null ? (block.productId as ProductRef) : null;

    if (producto) {
        return (
            <div className="h-full overflow-hidden rounded-2xl border border-border">
                <ProductCard product={producto as unknown as TApiProduct} />
            </div>
        );
    }

    // Vista previa del admin: producto elegido pero aún no guardado
    const id = typeof block.productId === "string" ? block.productId : "";
    const info = id ? preview?.[id] : undefined;
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white">
            <div className="relative aspect-square bg-zinc-50">
                {info?.imagen && <Image src={info.imagen} alt="" fill className="object-contain p-4" unoptimized />}
            </div>
            <div className="space-y-1 p-3">
                <p className="line-clamp-2 text-sm font-medium text-brand-charcoal">{info?.nombre || "Producto"}</p>
                {info?.precio !== undefined && <p className="text-sm font-semibold">S/ {info.precio.toFixed(2)}</p>}
            </div>
        </div>
    );
}

export default function SectionRenderer({ section, productosPreview }: Props) {
    const s = section.settings ?? {};
    const tipo = section.type;

    const fondo = valor(s.fondo, "ninguno");
    const oscuro = fondo === "oscuro";
    const ancho = valor(s.ancho, "contenido");
    const completo = ancho === "completo";
    const espaciado = ESPACIADO[valor(s.espaciado, "normal")];
    const mostrarTitulo = s.showTitle !== false;
    const centrado = tipo === "rich_text" && valor(s.alineacion, "izquierda") === "centro";

    const columnas = Math.min(6, Math.max(1, Number(s.gridColumns) || 4));
    const colsMovilDefecto = tipo === "featured_collections" && columnas <= 2 ? 1 : 2;
    const colsMovil = Number(valor(s.columnasMovil as number | "" | null | undefined, colsMovilDefecto)) === 1 ? 1 : 2;
    const carrusel = valor(s.modoMovil, "grilla") === "carrusel";

    const textoPosicion = valor(s.textoPosicion, "abajo") as "abajo" | "centro" | "oculto";

    const encabezado = mostrarTitulo ? (
        <Encabezado
            titulo={section.title}
            subtitulo={s.subtitulo}
            verTodoTexto={s.verTodoTexto}
            verTodoUrl={s.verTodoUrl}
            oscuro={oscuro}
            centrado={centrado}
        />
    ) : null;

    // Contenedor de la grilla: en celular, grilla o carrusel deslizable
    const grilla = (items: React.ReactNode[]) => (
        <div
            className={cn(
                "md:grid md:gap-4",
                COLS_ESCRITORIO[columnas],
                carrusel
                    ? cn("flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] md:overflow-visible md:pb-0", !completo && "-mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0")
                    : cn("grid gap-2.5 sm:gap-3", COLS_MOVIL[colsMovil])
            )}
        >
            {items.map((item, i) => (
                <div key={i} className={cn(carrusel && cn("shrink-0 snap-start md:w-auto", ANCHO_ITEM_CARRUSEL[colsMovil]))}>
                    {item}
                </div>
            ))}
        </div>
    );

    let cuerpo: React.ReactNode = null;

    if (tipo === "rich_text") {
        if (!s.bodyText) return null;
        cuerpo = (
            <div
                className={cn(
                    "prose prose-sm mx-auto max-w-3xl md:prose-base",
                    oscuro ? "prose-invert" : "text-foreground",
                    centrado && "text-center"
                )}
                dangerouslySetInnerHTML={{ __html: s.bodyText }}
            />
        );
    } else if (tipo === "featured_collections") {
        if (!section.blocks?.length) return null;
        const aspecto = ASPECTO[valor(s.proporcion, "27/9")] ?? ASPECTO["27/9"];
        const ajusteDefecto = columnas <= 2 ? "cubrir" : "contener";
        const ajuste = valor(s.ajusteImagen, "auto") === "auto" ? ajusteDefecto : (s.ajusteImagen as "cubrir" | "contener");
        cuerpo = grilla(
            section.blocks.map((block, i) => (
                <BloqueImagen
                    key={block._id ?? i}
                    block={block}
                    aspecto={aspecto}
                    ajuste={ajuste}
                    textoPosicion={textoPosicion}
                    redondeado={!completo}
                    sizes={`(max-width: 768px) ${colsMovil === 1 ? "100vw" : "50vw"}, ${Math.round(100 / columnas)}vw`}
                />
            ))
        );
    } else if (tipo === "product_grid") {
        if (!section.blocks?.length) return null;
        const aspectoBanner = s.proporcion ? ASPECTO[s.proporcion] : "aspect-[4/1] min-h-[200px] sm:min-h-[250px]";
        const items = section.blocks
            .map((block, i) => {
                if (block.productId) return <TarjetaProducto key={block._id ?? i} block={block} preview={productosPreview} />;
                if (!block.imageUrl) return null;
                return (
                    <BloqueImagen
                        key={block._id ?? i}
                        block={block}
                        aspecto={aspectoBanner}
                        ajuste={s.ajusteImagen === "cubrir" ? "cubrir" : "contener"}
                        textoPosicion={textoPosicion}
                        redondeado={!completo}
                        sizes="(max-width: 768px) 100vw, 50vw"
                    />
                );
            })
            .filter(Boolean) as React.ReactNode[];
        if (items.length === 0) return null;
        cuerpo = grilla(items);
    } else {
        return null; // image_gallery: se muestra en la sección "Ubicación"
    }

    const fondoClase = fondo === "gris" ? "bg-[#f5f5f7]" : oscuro ? "bg-brand-black" : "";

    return (
        <section className={cn(fondoClase, espaciado, fondo !== "ninguno" && "my-4 md:my-8")}>
            <div className={cn("mx-auto w-full", completo ? "max-w-none" : "max-w-7xl px-4 sm:px-6")}>
                {completo ? <div className="mx-auto max-w-7xl px-4 sm:px-6">{encabezado}</div> : encabezado}
                {cuerpo}
            </div>
        </section>
    );
}

// File: frontend/src/modules/precios/services/precios.service.ts
//
// Datos de las páginas /precios: se arman con el catálogo real (mismo endpoint
// que /catalogo), así los precios siempre coinciden con las fichas de producto.

import "server-only";
import { getCatalogData } from "@/src/services/catalog";

/** Descuento fijo por pago en efectivo/transferencia en iPhone (igual que el checkout y el backend) */
export const DESCUENTO_EFECTIVO_IPHONE = 100;

export interface ColorModelo {
    nombre: string;
    slug: string;
    disponible: boolean;
}

export interface CapacidadModelo {
    capacidad: string;
    precio: number;
}

export interface ModeloPrecio {
    modelo: string;
    ancla: string;
    desde: number;
    hasta: number;
    /** Precio de lista más alto (antes de descuento), si existe */
    precioLista: number | null;
    disponible: boolean;
    imagen: string | null;
    colores: ColorModelo[];
    capacidades: CapacidadModelo[];
    /** Producto al que enlazar (el primero disponible) */
    slugPrincipal: string;
}

export interface PreciosCategoria {
    categoria: string;
    categoriaSlug: string;
    esIphone: boolean;
    modelos: ModeloPrecio[];
    totalProductos: number;
}

type ProductoCatalogo = NonNullable<Awaited<ReturnType<typeof getCatalogData>>>["products"][number];

const SEPARADOR = /\s+[–—-]\s+/;
const limpiar = (texto: string) => texto.replace(/\s+/g, " ").trim();
const anclaDe = (texto: string) =>
    texto
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

/** "iPhone 17 Pro Max - Silver" → { modelo: "iPhone 17 Pro Max", color: "Silver" } */
function separarNombre(nombre: string): { modelo: string; color: string | null } {
    const [modelo, ...resto] = limpiar(nombre).split(SEPARADOR);
    return { modelo: limpiar(modelo), color: resto.length ? limpiar(resto.join(" - ")) : null };
}

/** Elige la escritura más común del modelo ("iPhone 17 Pro" frente a "iPhone 17 pro") */
function nombreMasComun(nombres: string[]): string {
    const conteo = new Map<string, number>();
    nombres.forEach((n) => conteo.set(n, (conteo.get(n) ?? 0) + 1));
    return [...conteo.entries()].sort((a, b) => b[1] - a[1] || (/[A-Z]/.test(b[0]) ? 1 : -1))[0][0];
}

/** "128 gb" → "128 GB", "silver" → "Silver" */
const formatearAtributo = (valor: string) => {
    const v = limpiar(valor);
    const almacenamiento = v.match(/^(\d+(?:[.,]\d+)?)\s*(gb|tb)$/i);
    if (almacenamiento) return `${almacenamiento[1]} ${almacenamiento[2].toUpperCase()}`;
    return v.charAt(0).toUpperCase() + v.slice(1);
};

/** Nombres escritos todo en mayúsculas → formato oración ("MICA DE VIDRIO" → "Mica de vidrio") */
const normalizarNombre = (nombre: string) => {
    const n = limpiar(nombre);
    return n === n.toUpperCase() && /[A-Z]{4,}/.test(n) ? n.charAt(0) + n.slice(1).toLowerCase() : n;
};

function preciosDeProducto(p: ProductoCatalogo): CapacidadModelo[] {
    const variantes = (p.variants ?? []).filter((v) => Number(v.precio) > 0);
    if (variantes.length > 0) {
        return variantes.map((v) => ({
            capacidad:
                Object.values((v.atributos ?? {}) as Record<string, string>).map(formatearAtributo).join(" / ") ||
                v.nombre ||
                "Única",
            precio: Number(v.precio),
        }));
    }
    return Number(p.precio) > 0 ? [{ capacidad: "Única", precio: Number(p.precio) }] : [];
}

const tieneStock = (p: ProductoCatalogo) =>
    Number(p.stock ?? 0) > 0 || (p.variants ?? []).some((v) => Number(v.stock ?? 0) > 0);

export async function getPreciosCategoria(slug: string): Promise<PreciosCategoria | null> {
    const data = await getCatalogData([slug], { limit: "200" });
    if (!data || data.isFallback || !data.context.categoryName || data.context.categorySlug !== slug) return null;

    // En iPhone el nombre es "Modelo - Color" y se agrupan los colores de un mismo modelo.
    // En las demás categorías el " - " separa submodelos ("Airpods - Pro3"): cada producto va aparte.
    const agrupar = slug === "iphone";
    const grupos = new Map<string, { nombres: string[]; productos: ProductoCatalogo[] }>();
    data.products.forEach((p) => {
        const modelo = agrupar ? separarNombre(p.nombre).modelo : normalizarNombre(p.nombre);
        const clave = agrupar ? modelo.toLowerCase() : p.slug;
        const grupo = grupos.get(clave) ?? { nombres: [], productos: [] };
        grupo.nombres.push(modelo);
        grupo.productos.push(p);
        grupos.set(clave, grupo);
    });

    const modelos: ModeloPrecio[] = [...grupos.values()]
        .map(({ nombres, productos }) => {
            const modelo = nombreMasComun(nombres);

            // Capacidades: precio más bajo de cada capacidad entre todos los colores
            const porCapacidad = new Map<string, number>();
            productos.flatMap(preciosDeProducto).forEach(({ capacidad, precio }) => {
                const clave = capacidad.toLowerCase();
                porCapacidad.set(clave, Math.min(porCapacidad.get(clave) ?? Infinity, precio));
            });
            const etiquetas = new Map(productos.flatMap(preciosDeProducto).map((c) => [c.capacidad.toLowerCase(), c.capacidad]));
            const capacidades = [...porCapacidad.entries()]
                .map(([clave, precio]) => ({ capacidad: etiquetas.get(clave) ?? clave, precio }))
                .sort((a, b) => a.precio - b.precio);

            const precios = capacidades.map((c) => c.precio);
            const listas = productos.map((p) => Number(p.precioComparativo)).filter((n) => n > 0);
            const disponibles = productos.filter(tieneStock);
            const principal = disponibles[0] ?? productos[0];

            return {
                modelo,
                ancla: anclaDe(modelo),
                desde: precios.length ? Math.min(...precios) : 0,
                hasta: precios.length ? Math.max(...precios) : 0,
                precioLista: listas.length ? Math.max(...listas) : null,
                disponible: disponibles.length > 0,
                imagen: principal.imagenes?.[0] ?? null,
                colores: !agrupar ? [] : productos
                    .map((p) => ({
                        nombre: separarNombre(p.nombre).color ?? "Único",
                        slug: p.slug,
                        disponible: tieneStock(p),
                    }))
                    .sort((a, b) => Number(b.disponible) - Number(a.disponible) || a.nombre.localeCompare(b.nombre)),
                capacidades,
                slugPrincipal: principal.slug,
            };
        })
        .filter((m) => m.desde > 0)
        // Primero los disponibles y, dentro, los de mayor precio (gama alta / más recientes)
        .sort((a, b) => Number(b.disponible) - Number(a.disponible) || b.desde - a.desde);

    return {
        categoria: data.context.categoryName,
        categoriaSlug: slug,
        esIphone: slug === "iphone",
        modelos,
        totalProductos: data.products.length,
    };
}

/** Categorías con productos activos (las que tienen página de precios) */
export async function getCategoriasConPrecios(): Promise<{ slug: string; productCount: number }[]> {
    try {
        const res = await fetch(`${process.env.API_URL}/seo/catalog-paths`, { next: { revalidate: 3600 } });
        if (!res.ok) return [];
        const json = await res.json();
        return (json.paths ?? [])
            .filter((p: { type: string }) => p.type === "category")
            .map((p: { path: string; productCount: number }) => ({
                slug: p.path.replace("/catalogo/", ""),
                productCount: p.productCount,
            }));
    } catch {
        return [];
    }
}

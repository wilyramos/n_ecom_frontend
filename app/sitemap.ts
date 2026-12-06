import type { MetadataRoute } from "next";

import { GetAllProductsSlug } from "@/src/services/products";
import { getCategories } from "@/src/services/categorys";
import { SITE_URL } from "@/lib/site";

const BASE_URL = SITE_URL;

// Regenerar el sitemap cada hora (antes quedaba fijo desde el último deploy).
export const revalidate = 3600;

type Products = Awaited<ReturnType<typeof GetAllProductsSlug>>;
type Categories = Awaited<ReturnType<typeof getCategories>>;

type CatalogPath = {
    path: string;
    type: "category" | "brand" | "category-brand" | "category-line" | "category-brand-line";
    productCount: number;
    lastModified: string;
};

/** Páginas del CMS que deben indexarse (se publican solo si existen y están activas) */
const CMS_SLUGS = ["terminos-y-condiciones", "cambios-devoluciones"];

/**
 * Combinaciones de catálogo con productos activos (categoría, marca, línea y sus
 * cruces), calculadas por el backend sin duplicados ni slugs ambiguos.
 * Devuelve null si el endpoint falla, para usar las categorías como respaldo.
 */
async function getCatalogPaths(): Promise<CatalogPath[] | null> {
    try {
        const res = await fetch(`${process.env.API_URL}/seo/catalog-paths`, {
            next: { revalidate: 3600 },
        });
        if (!res.ok) return null;
        const json = await res.json();
        return Array.isArray(json.paths) ? (json.paths as CatalogPath[]) : null;
    } catch (error) {
        console.error("Sitemap: error obteniendo rutas de catálogo", error);
        return null;
    }
}

/** Devuelve la fecha de actualización de una página del CMS, o null si no está publicada */
async function getCmsPage(slug: string): Promise<{ slug: string; updatedAt?: string } | null> {
    try {
        const res = await fetch(`${process.env.API_URL}/pages/slug/${slug}`, {
            next: { revalidate: 3600 },
        });
        if (!res.ok) return null;
        const json = await res.json();
        return json?.data?.slug ? { slug: json.data.slug, updatedAt: json.data.updatedAt } : null;
    } catch {
        return null;
    }
}

function getValidDate(value?: string | Date | null): Date {
    if (!value) return new Date();

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? new Date() : date;
}

// Corrección: Guard de tipo genérico para preservar las propiedades de item (como updatedAt)
function isValidSlug<T extends { slug?: string | null }>(
    item: T
): item is T & { slug: string } {
    return (
        typeof item.slug === "string" &&
        item.slug.trim().length > 0
    );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date();

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${BASE_URL}/`,
            lastModified: now,
            changeFrequency: "daily",
            priority: 1,
        },
        {
            url: `${BASE_URL}/catalogo`,
            lastModified: now,
            changeFrequency: "daily",
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/categorias`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/ofertas`,
            lastModified: now,
            changeFrequency: "daily",
            priority: 0.8,
        },
        {
            url: `${BASE_URL}/novedades`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/hc`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${BASE_URL}/hc/contacto-y-soporte`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${BASE_URL}/hc/preguntas-frecuentes`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/hc/proceso-de-compra`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${BASE_URL}/hc/politicas-de-privacidad`,
            lastModified: now,
            changeFrequency: "yearly",
            priority: 0.3,
        },
        {
            url: `${BASE_URL}/cookies`,
            lastModified: now,
            changeFrequency: "yearly",
            priority: 0.2,
        },
        {
            url: `${BASE_URL}/libro-de-reclamaciones`,
            lastModified: now,
            changeFrequency: "yearly",
            priority: 0.3,
        },
    ];

    // Si la API falla, se publican igualmente las rutas estáticas en lugar de
    // devolver error (getCategories llama a notFound() ante una respuesta no OK).
    const [products, categories, catalogPaths, cmsPages] =
        await Promise.all([
            GetAllProductsSlug().catch((error) => {
                console.error("Sitemap: error obteniendo productos", error);
                return [] as Products;
            }),
            getCategories().catch((error) => {
                console.error("Sitemap: error obteniendo categorías", error);
                return [] as Categories;
            }),
            getCatalogPaths(),
            Promise.all(CMS_SLUGS.map(getCmsPage)),
        ]);

    // Productos: /productos/[slug]
    const productRoutes: MetadataRoute.Sitemap = (products as Products)
        .filter(isValidSlug)
        .map((product) => ({
            url: `${BASE_URL}/productos/${encodeURIComponent(product.slug)}`,
            lastModified: getValidDate(product.updatedAt),
            changeFrequency: "weekly",
            priority: 0.8,
        }));

    // Catálogo: solo combinaciones con productos (una categoría vacía no se indexa).
    // Si el endpoint falla, se usan todas las categorías como antes.
    const categoryRoutes: MetadataRoute.Sitemap = catalogPaths
        ? catalogPaths.map((entry) => ({
            url: `${BASE_URL}${entry.path}`,
            lastModified: getValidDate(entry.lastModified),
            changeFrequency: "weekly",
            priority: entry.type === "category" || entry.type === "brand" ? 0.8 : 0.6,
        }))
        : (categories as Categories)
            .filter(isValidSlug)
            .map((category) => ({
                url: `${BASE_URL}/catalogo/${encodeURIComponent(category.slug)}`,
                lastModified: getValidDate(category.updatedAt),
                changeFrequency: "weekly",
                priority: 0.7,
            }));

    // Listas de precios: /precios y /precios/[categoria] (solo categorías con productos)
    const priceRoutes: MetadataRoute.Sitemap = catalogPaths
        ? [
            { url: `${BASE_URL}/precios`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
            ...catalogPaths
                .filter((entry) => entry.type === "category")
                .map((entry) => ({
                    url: `${BASE_URL}${entry.path.replace("/catalogo/", "/precios/")}`,
                    lastModified: getValidDate(entry.lastModified),
                    changeFrequency: "daily" as const,
                    priority: 0.8,
                })),
        ]
        : [];

    // Páginas legales del CMS: /[slug]
    const cmsRoutes: MetadataRoute.Sitemap = cmsPages
        .filter((page): page is { slug: string; updatedAt?: string } => page !== null)
        .map((page) => ({
            url: `${BASE_URL}/${encodeURIComponent(page.slug)}`,
            lastModified: getValidDate(page.updatedAt),
            changeFrequency: "yearly",
            priority: 0.3,
        }));

    // Eliminar URLs duplicadas.
    const uniqueRoutes = new Map<
        string,
        MetadataRoute.Sitemap[number]
    >();

    for (const route of [
        ...staticRoutes,
        ...categoryRoutes,
        ...priceRoutes,
        ...cmsRoutes,
        ...productRoutes,
    ]) {
        uniqueRoutes.set(route.url, route);
    }

    return Array.from(uniqueRoutes.values());
}
// File: frontend/app/(store)/precios/page.tsx
// Índice de listas de precios por categoría

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { getCategoriasConPrecios, getPreciosCategoria } from "@/src/modules/precios/services/precios.service";

const soles = (n: number) =>
    `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const title = "Lista de precios de iPhone, iPad y accesorios Apple en Perú";
const description =
    "Precios actualizados de iPhone, iPad y accesorios Apple en Perú, en soles e IGV incluido. Envíos a todo el país: Lima en 24 h y provincias en 48 a 72 h.";

export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: absoluteUrl("/precios") },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: absoluteUrl("/precios"), locale: "es_PE", type: "website" },
};

export default async function PreciosPage() {
    const categorias = await getCategoriasConPrecios();
    const listas = (
        await Promise.all(categorias.map((c) => getPreciosCategoria(c.slug).catch(() => null)))
    ).filter((l): l is NonNullable<typeof l> => Boolean(l && l.modelos.length));

    if (listas.length === 0) notFound();

    return (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <Breadcrumbs items={[]} current="Precios" className="mb-6" />
            <header className="mb-8 space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">Lista de precios en Perú</h1>
                <p className="max-w-3xl text-sm leading-6 text-zinc-700">
                    Precios actualizados de nuestro catálogo, en soles e IGV incluido. Elige una categoría para ver el
                    precio de cada modelo, sus capacidades y colores disponibles.
                </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {listas.map((l) => (
                    <Link
                        key={l.categoriaSlug}
                        href={`/precios/${l.categoriaSlug}`}
                        className="group rounded-xl border border-zinc-200 p-5 transition-colors hover:border-zinc-900"
                    >
                        <h2 className="text-base font-semibold text-zinc-950">Precio de {l.categoria}</h2>
                        <p className="mt-1 text-sm text-zinc-600">
                            {l.modelos.length} modelos · desde {soles(Math.min(...l.modelos.map((m) => m.desde)))}
                        </p>
                        <ul className="mt-3 space-y-1 text-xs text-zinc-500">
                            {l.modelos.slice(0, 4).map((m) => (
                                <li key={m.ancla}>{m.modelo}</li>
                            ))}
                        </ul>
                        <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-zinc-900">
                            Ver precios <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                    </Link>
                ))}
            </div>
        </main>
    );
}

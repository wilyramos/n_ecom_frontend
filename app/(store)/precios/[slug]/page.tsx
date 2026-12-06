// File: frontend/app/(store)/precios/[slug]/page.tsx
// Lista de precios por categoría, generada con el catálogo real (SEO: "precio iphone 17 perú")

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Truck, ShieldCheck, Banknote } from "lucide-react";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";
import {
    DESCUENTO_EFECTIVO_IPHONE,
    getPreciosCategoria,
    type ModeloPrecio,
} from "@/src/modules/precios/services/precios.service";

interface Props {
    params: Promise<{ slug: string }>;
}

const soles = (n: number) =>
    `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const mesActual = () =>
    new Date().toLocaleDateString("es-PE", { month: "long", year: "numeric", timeZone: "America/Lima" });

const fechaHoy = () =>
    new Date().toLocaleDateString("es-PE", { dateStyle: "long", timeZone: "America/Lima" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const datos = await getPreciosCategoria(slug);
    if (!datos || datos.modelos.length === 0) return { title: "Precios" };

    const desde = Math.min(...datos.modelos.map((m) => m.desde));
    const title = `Precio de ${datos.categoria} en Perú (${mesActual()})`;
    const description = `Lista de precios actualizada de ${datos.modelos.length} modelos de ${datos.categoria} en Perú, desde ${soles(desde)}. Envíos a todo el país: Lima en 24 h y provincias en 48 a 72 h.`;
    const url = absoluteUrl(`/precios/${slug}`);

    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
            title: `${title} | ${SITE_NAME}`,
            description,
            url,
            siteName: SITE_NAME,
            images: [{ url: datos.modelos[0].imagen ?? DEFAULT_OG_IMAGE, alt: title }],
            locale: "es_PE",
            type: "website",
        },
        twitter: { card: "summary_large_image", title, description },
    };
}

/** "del iPhone 17", "de Airpods - Pro3": se usa "del" solo con los modelos de Apple más conocidos */
const articulo = (modelo: string) => (/^(iphone|ipad|apple watch)/i.test(modelo) ? "del" : "de");

function precioEfectivo(m: ModeloPrecio, esIphone: boolean) {
    return esIphone ? m.desde - DESCUENTO_EFECTIVO_IPHONE : null;
}

export default async function PreciosCategoriaPage({ params }: Props) {
    const { slug } = await params;
    const datos = await getPreciosCategoria(slug);
    if (!datos || datos.modelos.length === 0) notFound();

    const { categoria, modelos, esIphone } = datos;
    const masBarato = [...modelos].sort((a, b) => a.desde - b.desde)[0];
    const masCaro = [...modelos].sort((a, b) => b.hasta - a.hasta)[0];
    const disponibles = modelos.filter((m) => m.disponible).length;

    const preguntas = [
        {
            pregunta: `¿Cuál es el ${categoria} más barato en Neoshop?`,
            respuesta: `El ${masBarato.modelo}, desde ${soles(masBarato.desde)}${
                esIphone ? ` (${soles(masBarato.desde - DESCUENTO_EFECTIVO_IPHONE)} pagando en efectivo o transferencia)` : ""
            }.`,
        },
        {
            pregunta: `¿Cuánto cuesta el ${masCaro.modelo} en Perú?`,
            respuesta:
                masCaro.desde === masCaro.hasta
                    ? `El ${masCaro.modelo} cuesta ${soles(masCaro.desde)} en Neoshop Importaciones.`
                    : `El ${masCaro.modelo} cuesta entre ${soles(masCaro.desde)} y ${soles(masCaro.hasta)}, según la capacidad.`,
        },
        ...(esIphone
            ? [
                {
                    pregunta: "¿Hay descuento por pagar en efectivo?",
                    respuesta: `Sí. Los iPhone tienen un descuento de ${soles(DESCUENTO_EFECTIVO_IPHONE)} pagando por transferencia o en efectivo.`,
                },
            ]
            : []),
        {
            pregunta: "¿Hacen envíos a todo el Perú?",
            respuesta: "Sí. Realizamos despachos a nivel nacional. Lima recibe en 24 horas y provincias entre 48 y 72 horas.",
        },
        {
            pregunta: "¿Qué métodos de pago aceptan?",
            respuesta:
                "Aceptamos tarjetas Visa, Mastercard y American Express, billeteras digitales, Yape y Plin. Si Mercado Pago está disponible en tu compra, también puedes pagar con él.",
        },
    ];

    const itemList = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `Precios de ${categoria} en Perú`,
        itemListElement: modelos.map((m, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/productos/${encodeURIComponent(m.slugPrincipal)}`),
            name: m.modelo,
        })),
    };

    return (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <JsonLd data={itemList} />
            <Breadcrumbs
                items={[{ label: "Precios", href: "/precios" }]}
                current={categoria}
                className="mb-6"
            />

            <header className="mb-8 space-y-3">
                <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                    Precio de {categoria} en Perú
                </h1>
                <p className="text-sm text-zinc-500">
                    Actualizado el {fechaHoy()} · Precios en soles, IGV incluido
                </p>
                <p className="max-w-3xl text-sm leading-6 text-zinc-700">
                    Lista de precios de {modelos.length} modelos de {categoria} en Neoshop Importaciones
                    ({disponibles} con stock disponible), con envío a todo el Perú. Los precios se actualizan
                    automáticamente con nuestro catálogo: el precio que ves aquí es el mismo de la ficha de cada producto.
                </p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-zinc-600">
                    <li className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> Lima en 24 h, provincias en 48–72 h</li>
                    <li className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Productos nuevos y sellados</li>
                    {esIphone && (
                        <li className="flex items-center gap-1.5">
                            <Banknote className="h-3.5 w-3.5" /> {soles(DESCUENTO_EFECTIVO_IPHONE)} menos en efectivo o transferencia
                        </li>
                    )}
                </ul>
            </header>

            {/* Tabla resumen */}
            <section aria-labelledby="tabla-precios" className="mb-12">
                <h2 id="tabla-precios" className="mb-3 text-lg font-semibold text-zinc-950">
                    Tabla de precios de {categoria}
                </h2>
                <div className="overflow-x-auto rounded-xl border border-zinc-200">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Modelo</th>
                                <th className="px-4 py-3 font-semibold">Precio desde</th>
                                {esIphone && <th className="px-4 py-3 font-semibold">En efectivo</th>}
                                <th className="px-4 py-3 font-semibold">Disponibilidad</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {modelos.map((m) => (
                                <tr key={m.ancla}>
                                    <td className="px-4 py-3">
                                        <a href={`#${m.ancla}`} className="font-medium text-zinc-900 hover:underline">
                                            {m.modelo}
                                        </a>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-zinc-950">{soles(m.desde)}</td>
                                    {esIphone && (
                                        <td className="px-4 py-3 text-zinc-700">{soles(precioEfectivo(m, esIphone)!)}</td>
                                    )}
                                    <td className="px-4 py-3">
                                        {m.disponible ? (
                                            <span className="text-emerald-700">En stock</span>
                                        ) : (
                                            <span className="text-zinc-400">Agotado</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Detalle por modelo */}
            <div className="space-y-10">
                {modelos.map((m) => (
                    <section key={m.ancla} id={m.ancla} className="scroll-mt-24 grid gap-6 border-t border-zinc-200 pt-8 md:grid-cols-[200px_1fr]">
                        <div className="flex items-start justify-center">
                            {m.imagen && (
                                <Image
                                    src={m.imagen}
                                    alt={`${m.modelo} - precio en Perú`}
                                    width={200}
                                    height={200}
                                    className="h-auto w-40 object-contain md:w-full"
                                />
                            )}
                        </div>
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-xl font-semibold text-zinc-950">Precio {articulo(m.modelo)} {m.modelo} en Perú</h2>
                                <p className="mt-1 text-sm text-zinc-600">
                                    {m.desde === m.hasta ? (
                                        <>Precio: <strong className="text-zinc-950">{soles(m.desde)}</strong></>
                                    ) : (
                                        <>Desde <strong className="text-zinc-950">{soles(m.desde)}</strong> hasta {soles(m.hasta)} según la capacidad</>
                                    )}
                                    {m.precioLista && m.precioLista > m.desde && (
                                        <> · <span className="line-through text-zinc-400">{soles(m.precioLista)}</span></>
                                    )}
                                </p>
                            </div>

                            {m.capacidades.length > 1 && (
                                <table className="w-full max-w-md text-sm">
                                    <tbody className="divide-y divide-zinc-100">
                                        {m.capacidades.map((c) => (
                                            <tr key={c.capacidad}>
                                                <td className="py-2 text-zinc-700">{m.modelo} {c.capacidad}</td>
                                                <td className="py-2 text-right font-semibold text-zinc-950">{soles(c.precio)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {m.colores.length > 0 && (
                            <div>
                                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">Colores</p>
                                <ul className="flex flex-wrap gap-2">
                                    {m.colores.map((c) => (
                                        <li key={c.slug}>
                                            <Link
                                                href={`/productos/${encodeURIComponent(c.slug)}`}
                                                className={
                                                    c.disponible
                                                        ? "inline-flex items-center gap-1 rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-800 hover:border-zinc-900"
                                                        : "inline-flex items-center gap-1 rounded-full border border-dashed border-zinc-200 px-3 py-1 text-xs text-zinc-400"
                                                }
                                            >
                                                {c.disponible && <Check className="h-3 w-3" />}
                                                {c.nombre}
                                                {!c.disponible && " (agotado)"}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            )}

                            <Link
                                href={`/productos/${encodeURIComponent(m.slugPrincipal)}`}
                                className="inline-flex items-center rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                            >
                                Ver {m.modelo}
                            </Link>
                        </div>
                    </section>
                ))}
            </div>

            {/* Preguntas frecuentes */}
            <section aria-labelledby="faq" className="mt-14 border-t border-zinc-200 pt-8">
                <h2 id="faq" className="mb-4 text-lg font-semibold text-zinc-950">
                    Preguntas frecuentes sobre el precio de {categoria}
                </h2>
                <div className="space-y-4">
                    {preguntas.map((p) => (
                        <div key={p.pregunta}>
                            <h3 className="text-sm font-semibold text-zinc-900">{p.pregunta}</h3>
                            <p className="mt-1 text-sm leading-6 text-zinc-700">{p.respuesta}</p>
                        </div>
                    ))}
                </div>
                <p className="mt-6 text-sm text-zinc-600">
                    ¿Buscas otra categoría? Mira todas las{" "}
                    <Link href="/precios" className="font-medium text-zinc-900 underline">listas de precios</Link> o el{" "}
                    <Link href={`/catalogo/${datos.categoriaSlug}`} className="font-medium text-zinc-900 underline">
                        catálogo de {categoria}
                    </Link>.
                </p>
            </section>
        </main>
    );
}

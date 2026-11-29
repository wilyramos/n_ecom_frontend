import React from "react";
import Sidebarcs from "@/components/home/clientservice/Sidebarcs";
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
    // Objeto con plantilla: las subpáginas reciben "Título | Neoshop" automáticamente.
    title: {
        default: "Centro de ayuda",
        template: "%s | Neoshop",
    },
    description:
        "Soporte, proceso de compra, preguntas frecuentes, políticas de privacidad y contacto de neoshop. Respuestas rápidas para tus compras en Perú.",
    keywords: [
        "neoshop",
        "centro de ayuda",
        "soporte",
        "preguntas frecuentes",
        "proceso de compra",
        "contacto",
        "políticas de privacidad",
        "tienda online Perú",
        "atención al cliente",
    ],
    openGraph: {
        title: "Centro de ayuda | Neoshop",
        description:
            "Soporte y respuestas rápidas para tus compras en neoshop: proceso de compra, preguntas frecuentes y contacto.",
        siteName: SITE_NAME,
        type: "website",
        locale: "es_PE",
        images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Centro de ayuda Neoshop" }],
    },
    robots: { index: true, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-col min-h-screen bg-white text-brand-charcoal">
            <div className="flex flex-1 w-full max-w-6xl mx-auto px-4 py-8 pb-24 md:pb-8">
                <aside className="w-64 flex-shrink-0">
                    <Sidebarcs />
                </aside>
                <main className="flex-1 min-w-0 md:pl-8">{children}</main>
            </div>
        </div>
    );
}

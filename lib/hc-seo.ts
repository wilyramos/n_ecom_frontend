// File: frontend/lib/hc-seo.ts

import type { Metadata } from "next";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

interface HcMetadataInput {
    /** Título de la página sin el sufijo (la plantilla "%s | Neoshop" lo agrega en <title>). */
    title: string;
    description: string;
    /** Ruta interna, por ejemplo "/hc/preguntas-frecuentes". */
    path: string;
}

/** Metadatos SEO homogéneos para las páginas del centro de ayuda. */
export function buildHcMetadata({ title, description, path }: HcMetadataInput): Metadata {
    const url = absoluteUrl(path);
    const fullTitle = `${title} | ${SITE_NAME}`;

    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
            title: fullTitle,
            description,
            url,
            siteName: SITE_NAME,
            type: "website",
            locale: "es_PE",
            images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: fullTitle }],
        },
        robots: { index: true, follow: true },
    };
}

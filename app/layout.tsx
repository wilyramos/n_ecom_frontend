// File: frontend/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { Montserrat, Inter } from "next/font/google";
import { Toaster } from 'sonner';
import { GoogleOAuthProvider } from '@react-oauth/google';
import MercadoPagoProvider from "@/components/provider/MercadoPagoProvider";
import Script from 'next/script';
import { Analytics } from "@vercel/analytics/next";

const montserrat = Montserrat({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-montserrat",
});

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

export const metadata: Metadata = {
    metadataBase: new URL("https://www.neoshopimportaciones.com"),
    title: {
        default: "Neoshop Importaciones | Tienda de tecnología en Perú",
        template: "%s | Neoshop Importaciones",
    },
    description:
        "Compra iPhone, iPad, MacBook, Apple Watch, AirPods y accesorios en Neoshop Importaciones. Explora nuestro catálogo de tecnología y consulta las opciones de envío y garantía en Perú.",
    applicationName: "Neoshop Importaciones",
    authors: [
        {
            name: "Neoshop Importaciones",
            url: "https://www.neoshopimportaciones.com",
        },
    ],
    creator: "Neoshop Importaciones",
    openGraph: {
        type: "website",
        locale: "es_PE",
        siteName: "Neoshop Importaciones",
        title: "Neoshop Importaciones | Tienda de tecnología en Perú",
        description:
            "Explora iPhone, iPad, MacBook, Apple Watch, AirPods y accesorios en Neoshop Importaciones.",
        images: [
            {
                url: "/miniaturagris.png",
                width: 1200,
                height: 630,
                alt: "Neoshop Importaciones",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Neoshop Importaciones | Tienda de tecnología en Perú",
        description:
            "Explora nuestro catálogo de productos Apple y accesorios tecnológicos.",
        images: ["/miniaturagris.png"],
    },
    icons: {
        icon: "/favicon.ico",
        shortcut: "/favicon.ico",
        apple: "/favicon.ico",
    },

    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },

};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const isProd = process.env.NEXT_PUBLIC_POWERPAY_ENV === 'production';
    const cdnBase = isProd
        ? 'https://components-bnpl-pe-bbva-production.moprestamo.com'
        : 'https://components-bnpl-pe-bbva-green.moprestamo.com';

    return (
        <html lang="es" className={`${montserrat.variable} ${inter.variable}`}>
            <head>
                {/* CSS Oficial de los Widgets Powerpay */}
                <link rel="stylesheet" href={`${cdnBase}/css/config.css`} />

                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@graph": [
                                {
                                    "@type": "Organization",
                                    "@id": "https://www.neoshopimportaciones.com/#organization",
                                    "name": "Neoshop Importaciones",
                                    "url": "https://www.neoshopimportaciones.com",
                                    "logo": "https://www.neoshopimportaciones.com/miniaturagris.png",
                                    "description": "Tienda online de iPhone, accesorios y tecnología en Perú",
                                    "sameAs": [
                                        "https://www.instagram.com/neoshopimportaciones",
                                        "https://www.facebook.com/people/Neoshop-Importaciones/61574230740862/"
                                    ],
                                    "contactPoint": {
                                        "@type": "ContactPoint",
                                        "telephone": "+51-902-900-653",
                                        "contactType": "Customer Service",
                                        "areaServed": "PE",
                                        "availableLanguage": ["es"]
                                    }
                                },
                                {
                                    // Nombre del sitio que muestra Google en los resultados
                                    "@type": "WebSite",
                                    "@id": "https://www.neoshopimportaciones.com/#website",
                                    "name": "Neoshop Importaciones",
                                    "alternateName": ["Neoshop", "neoshopimportaciones.com"],
                                    "url": "https://www.neoshopimportaciones.com",
                                    "inLanguage": "es-PE",
                                    "publisher": { "@id": "https://www.neoshopimportaciones.com/#organization" }
                                }
                            ]
                        }),
                    }}
                />
            </head>
            <body className={`${montserrat.className}`}>
                <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}>
                    <MercadoPagoProvider />
                    {children}
                    <Toaster
                        theme="light"
                        expand
                        position="top-center"
                        duration={5000}
                        richColors={false}
                    />
                </GoogleOAuthProvider>

                {/* Analíticas de Vercel: visitas y páginas vistas (solo producción). */}
                <Analytics />

                {/* Script ESM de Powerpay Web Components */}
                <Script
                    type="module"
                    src={`${cdnBase}/cdn/dist/powerpay-components/powerpay-components.esm.js`}
                    strategy="lazyOnload"
                />
            </body>
        </html>
    );
}
import type { Metadata } from "next";
import { buildHcMetadata } from "@/lib/hc-seo";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = buildHcMetadata({
    title: "Contacto y soporte",
    description: "Escríbenos por WhatsApp o correo, o visítanos en Surco, Lima. Atención de lunes a sábado de 12:00 pm a 8:00 pm.",
    path: "/hc/contacto-y-soporte",
});

const TELEFONO = "902 900 653";
const CORREO = "neoshopimportaciones@gmail.com";
const WHATSAPP_URL = "https://wa.me/51902900653";

const METODOS = [
    {
        title: "WhatsApp",
        value: TELEFONO,
        description: "Respuesta más rápida en horario de atención.",
        href: WHATSAPP_URL,
    },
    {
        title: "Correo",
        value: CORREO,
        description: "Consultas técnicas y solicitudes formales.",
        href: `mailto:${CORREO}`,
    },
    {
        title: "Ubicación",
        value: "Av. Caminos del Inca 257, Surco, piso 3, tienda 326",
        description: "Lima, Perú.",
        href: null,
    },
    {
        title: "Horario",
        value: "Lunes a sábado, 12:00 pm – 8:00 pm",
        description: "Fuera de horario, déjanos un mensaje por WhatsApp.",
        href: null,
    },
];

export default function ContactoSoportePage() {
    return (
        <article className="max-w-3xl mx-auto py-4 md:py-8">
            <JsonLd
                data={{
                    "@context": "https://schema.org",
                    "@type": "ContactPage",
                    name: "Contacto y soporte",
                    url: `${SITE_URL}/hc/contacto-y-soporte`,
                    mainEntity: {
                        "@type": "Organization",
                        name: "Neoshop Importaciones",
                        telephone: "+51-902-900-653",
                        email: CORREO,
                        address: {
                            "@type": "PostalAddress",
                            streetAddress: "Av. Caminos del Inca 257, piso 3, tienda 326",
                            addressLocality: "Surco",
                            addressRegion: "Lima",
                            addressCountry: "PE",
                        },
                    },
                }}
            />

            <header className="mb-10">
                <h1 className="text-3xl font-bold text-brand-charcoal mb-3">Contacto y soporte</h1>
                <p className="text-brand-gris">Nuestro equipo está listo para ayudarte con tus consultas.</p>
            </header>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {METODOS.map((metodo) => (
                    <div key={metodo.title} className="p-6 bg-white border border-brand-silver-border rounded-xl">
                        <dt className="text-[10px] font-bold uppercase tracking-widest text-brand-gris mb-2">{metodo.title}</dt>
                        <dd>
                            {metodo.href ? (
                                <a href={metodo.href} className="block text-sm font-bold text-brand-charcoal mb-1 hover:underline break-words">
                                    {metodo.value}
                                </a>
                            ) : (
                                <p className="text-sm font-bold text-brand-charcoal mb-1">{metodo.value}</p>
                            )}
                            <p className="text-xs text-brand-gris">{metodo.description}</p>
                        </dd>
                    </div>
                ))}
            </dl>
        </article>
    );
}

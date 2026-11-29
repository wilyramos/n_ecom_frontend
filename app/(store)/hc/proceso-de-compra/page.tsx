import type { Metadata } from "next";
import Link from "next/link";
import { buildHcMetadata } from "@/lib/hc-seo";

export const metadata: Metadata = buildHcMetadata({
    title: "Proceso de compra",
    description: "Conoce cómo funciona tu compra en neoshop: selección, pago, confirmación, preparación y envío a todo el Perú.",
    path: "/hc/proceso-de-compra",
});

const PASOS = [
    {
        id: "seleccion",
        title: "Selección de productos",
        description: "Explora nuestras categorías y agrega lo que busques a tu carrito.",
    },
    {
        id: "pago",
        title: "Pago",
        description: "Finaliza tu pedido con métodos confiables. Tus pagos se procesan con pasarelas seguras.",
    },
    {
        id: "confirmacion",
        title: "Confirmación",
        description: "Recibirás un correo con el resumen de tu pedido y tu número de orden.",
    },
    {
        id: "preparacion",
        title: "Preparación",
        description: "Cada producto pasa por un control de calidad y un embalaje protector antes del despacho.",
    },
    {
        id: "envio",
        title: "Envío y seguimiento",
        description: "Despachamos a todo el Perú. Lima recibe en 24 horas y provincias entre 48 y 72 horas.",
    },
];

export default function ProcesoCompraPage() {
    return (
        <article className="max-w-2xl mx-auto py-4 md:py-8">
            <header className="mb-12">
                <h1 className="text-3xl font-bold text-brand-charcoal mb-3">Proceso de compra</h1>
                <p className="text-brand-gris">Un flujo de compra simple, claro y transparente.</p>
            </header>

            <ol className="space-y-10">
                {PASOS.map((paso, index) => (
                    <li key={paso.id} id={paso.id} className="flex gap-6 scroll-mt-28">
                        <span
                            aria-hidden
                            className="flex-shrink-0 w-10 h-10 rounded-full bg-brand-action text-brand-charcoal flex items-center justify-center text-sm font-bold"
                        >
                            {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                            <h2 className="text-lg font-bold text-brand-charcoal mb-1">{paso.title}</h2>
                            <p className="text-sm text-brand-charcoal/70 leading-relaxed">{paso.description}</p>
                        </div>
                    </li>
                ))}
            </ol>

            <p className="mt-12 text-sm text-brand-gris">
                ¿Tienes dudas sobre tu pedido? Revisa las{" "}
                <Link href="/hc/preguntas-frecuentes" className="font-bold text-brand-charcoal underline underline-offset-4">
                    preguntas frecuentes
                </Link>{" "}
                o{" "}
                <Link href="/hc/contacto-y-soporte" className="font-bold text-brand-charcoal underline underline-offset-4">
                    contáctanos
                </Link>
                .
            </p>
        </article>
    );
}

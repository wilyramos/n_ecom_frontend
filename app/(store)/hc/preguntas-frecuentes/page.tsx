import Link from "next/link";
import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buildHcMetadata } from "@/lib/hc-seo";
import JsonLd from "@/components/seo/JsonLd";

export const metadata: Metadata = buildHcMetadata({
    title: "Preguntas frecuentes",
    description: "Resuelve tus dudas sobre compras, envíos, pagos, cambios, garantía y horario de atención en neoshop.",
    path: "/hc/preguntas-frecuentes",
});

const FAQS = [
    {
        question: "¿Cómo puedo realizar una compra?",
        answer: "Selecciona tu producto, agrégalo al carrito y finaliza la compra eligiendo tu método de pago. Recibirás una confirmación al completar el pedido.",
    },
    {
        question: "¿Hacen envíos a todo el Perú?",
        answer: "Sí. Realizamos despachos a nivel nacional. Lima recibe en 24 horas y provincias entre 48 y 72 horas.",
    },
    {
        question: "¿Qué hago si mi producto llega con daños?",
        answer: "Puedes solicitar un cambio dentro de los primeros 3 días hábiles. Es indispensable conservar el empaque original, los sellos y los accesorios completos.",
    },
    {
        question: "¿Qué métodos de pago aceptan?",
        answer: "Aceptamos tarjetas Visa, Mastercard y American Express, billeteras digitales, Yape y Plin. Si Mercado Pago está disponible en tu compra, también puedes pagar con él.",
    },
    {
        question: "¿Puedo devolver un equipo activado?",
        answer: "No. Por políticas de seguridad, los dispositivos abiertos, encendidos o activados no admiten devolución por arrepentimiento. Solo aplican cambios por fallas técnicas.",
    },
    {
        question: "¿Cuál es el horario de atención?",
        answer: "Lunes a sábado de 12:00 pm a 8:00 pm. Fuera de horario, déjanos un mensaje por WhatsApp y te responderemos a primera hora.",
    },
];

export default function PreguntasFrecuentesPage() {
    return (
        <article className="max-w-2xl mx-auto py-4 md:py-8">
            <JsonLd
                data={{
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: FAQS.map((faq) => ({
                        "@type": "Question",
                        name: faq.question,
                        acceptedAnswer: { "@type": "Answer", text: faq.answer },
                    })),
                }}
            />

            <header className="mb-10">
                <h1 className="text-3xl font-bold text-brand-charcoal mb-3">Preguntas frecuentes</h1>
                <p className="text-brand-gris">Todo lo que necesitas saber sobre tus compras.</p>
            </header>

            <Accordion type="single" collapsible className="w-full mb-12">
                {FAQS.map((faq, index) => (
                    <AccordionItem key={faq.question} value={`item-${index}`} className="border-brand-silver-border">
                        <AccordionTrigger className="text-sm font-bold text-brand-charcoal hover:no-underline py-4">
                            {faq.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm text-brand-charcoal/70 pb-4 leading-relaxed">
                            {faq.answer}
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-6 bg-brand-silver-border/40 rounded-xl">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-2">¿Más dudas?</h2>
                    <p className="text-sm text-brand-charcoal/70 mb-4">Nuestro equipo de soporte está listo para asesorarte.</p>
                    <Link href="/hc/contacto-y-soporte" className="text-sm font-bold text-brand-charcoal hover:underline">
                        Contáctanos →
                    </Link>
                </div>
                <div className="p-6 bg-brand-charcoal rounded-xl">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-white mb-2">Garantía neoshop</h2>
                    <p className="text-sm text-brand-silver mb-4">Todos nuestros productos cuentan con respaldo oficial y garantía local.</p>
                    <Link href="/hc/contacto-y-soporte" className="text-sm font-bold text-brand-action hover:underline">
                        Consulta tu garantía →
                    </Link>
                </div>
            </div>
        </article>
    );
}

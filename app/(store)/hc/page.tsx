import Link from "next/link";
import type { Metadata } from "next";
import { RiHeadphoneLine, RiShoppingBag3Line, RiChat1Line, RiFileShieldLine, RiArrowRightSLine, RiTruckLine, RiTimeLine } from "react-icons/ri";
import { buildHcMetadata } from "@/lib/hc-seo";

export const metadata: Metadata = buildHcMetadata({
    title: "Centro de ayuda",
    description: "Soporte, proceso de compra, envíos, preguntas frecuentes y contacto de neoshop. Encuentra la respuesta a tus dudas.",
    path: "/hc",
});

const CATEGORIAS = [
    { title: "Seguimiento", description: "Estado de tu pedido", href: "/track-order", icon: RiShoppingBag3Line },
    { title: "Envíos", description: "Plazos y entrega", href: "/hc/proceso-de-compra#envio", icon: RiTruckLine },
    { title: "Soporte", description: "Atención de lunes a sábado", href: "/hc/contacto-y-soporte", icon: RiHeadphoneLine },
];

const TEMAS = [
    { title: "Preguntas frecuentes", href: "/hc/preguntas-frecuentes", icon: RiChat1Line },
    { title: "Proceso de compra", href: "/hc/proceso-de-compra", icon: RiTimeLine },
    { title: "Políticas de privacidad", href: "/hc/politicas-de-privacidad", icon: RiFileShieldLine },
];

export default function CentroAyudaPage() {
    return (
        <div className="max-w-4xl mx-auto py-4 md:py-8">
            <header className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-brand-charcoal mb-2">Centro de ayuda</h1>
                <p className="text-sm text-brand-gris">Estamos aquí para ayudarte con tus compras en neoshop.</p>
            </header>

            <section aria-labelledby="accesos" className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                <h2 id="accesos" className="sr-only">Accesos rápidos</h2>
                {CATEGORIAS.map((cat) => (
                    <Link
                        key={cat.title}
                        href={cat.href}
                        className="flex flex-col items-center text-center p-6 bg-white border border-brand-silver-border rounded-2xl hover:shadow-md transition-shadow"
                    >
                        <div className="w-12 h-12 bg-brand-charcoal text-white rounded-full flex items-center justify-center mb-3">
                            <cat.icon size={22} aria-hidden />
                        </div>
                        <h3 className="text-sm font-bold text-brand-charcoal">{cat.title}</h3>
                        <p className="text-xs text-brand-gris mt-1">{cat.description}</p>
                    </Link>
                ))}
            </section>

            <section aria-labelledby="temas" className="space-y-3 mb-10">
                <h2 id="temas" className="text-lg font-bold text-brand-charcoal mb-4 px-1">Temas comunes</h2>
                {TEMAS.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="group flex items-center justify-between p-5 bg-white border border-brand-silver-border rounded-2xl hover:bg-brand-silver-border/40 transition-colors"
                    >
                        <div className="flex items-center gap-4">
                            <item.icon className="text-brand-gris group-hover:text-brand-charcoal" size={20} aria-hidden />
                            <span className="text-sm font-medium text-brand-charcoal">{item.title}</span>
                        </div>
                        <RiArrowRightSLine className="text-brand-gris" size={20} aria-hidden />
                    </Link>
                ))}
            </section>

            <section className="p-8 bg-brand-charcoal text-white rounded-[2rem] text-center">
                <h2 className="text-lg font-bold mb-2">¿Todavía necesitas ayuda?</h2>
                <p className="text-sm text-brand-silver mb-6">Nuestro equipo de soporte está disponible de lunes a sábado.</p>
                <Link
                    href="/hc/contacto-y-soporte"
                    className="inline-block bg-brand-action text-brand-charcoal px-8 py-3 rounded-full text-sm font-bold hover:brightness-95 transition"
                >
                    Contáctanos
                </Link>
            </section>
        </div>
    );
}

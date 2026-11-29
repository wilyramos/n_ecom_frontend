"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
    { name: "Centro de ayuda", short: "Ayuda", href: "/hc" },
    { name: "Contacto y soporte", short: "Contacto", href: "/hc/contacto-y-soporte" },
    { name: "Proceso de compra", short: "Compra", href: "/hc/proceso-de-compra" },
    { name: "Preguntas frecuentes", short: "Preguntas", href: "/hc/preguntas-frecuentes" },
    { name: "Políticas de privacidad", short: "Privacidad", href: "/hc/politicas-de-privacidad" },
];

const LEGAL_LINK = { name: "Política de cookies", href: "/cookies" };

export default function Sidebarcs() {
    const pathname = usePathname();

    return (
        <>
            {/* Escritorio: lista simple */}
            <aside className="sticky top-24 hidden md:flex md:flex-col w-72 h-fit">
                <nav aria-label="Centro de ayuda" className="flex-1 space-y-8">
                    <div>
                        <h2 className="px-2 mb-4 text-[10px] uppercase tracking-widest font-bold text-brand-gris">
                            Soporte
                        </h2>
                        <ul className="space-y-0.5">
                            {NAV_ITEMS.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            aria-current={isActive ? "page" : undefined}
                                            className={cn(
                                                "block px-2 py-2 text-sm transition-colors",
                                                isActive
                                                    ? "font-bold text-brand-charcoal"
                                                    : "text-brand-charcoal/70 hover:text-brand-charcoal"
                                            )}
                                        >
                                            {item.name}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    <div>
                        <Link
                            href={LEGAL_LINK.href}
                            className="block px-2 py-2 text-sm font-bold text-brand-charcoal/70 hover:text-brand-charcoal"
                        >
                            {LEGAL_LINK.name}
                        </Link>
                    </div>
                </nav>
            </aside>

            {/* Móvil: barra inferior fija */}
            <nav
                aria-label="Centro de ayuda"
                className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-brand-silver-border bg-white"
            >
                <ul className="flex justify-around items-center h-16">
                    {NAV_ITEMS.slice(0, 4).map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={cn(
                                        "text-[10px] font-bold uppercase tracking-wide",
                                        isActive ? "text-brand-charcoal" : "text-brand-gris"
                                    )}
                                >
                                    {item.short}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </>
    );
}

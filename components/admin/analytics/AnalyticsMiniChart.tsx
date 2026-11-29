// File: frontend/components/admin/analytics/AnalyticsMiniChart.tsx
// Resumen de tráfico de los últimos 7 días para el panel principal del admin.
// Server Component: los datos se leen en el servidor con el token de Vercel.

import Link from "next/link";
import { ArrowUpRight, Eye, Users } from "lucide-react";
import {
    getAnalyticsConfig,
    getDaily,
    getOverview,
    type DailyPoint,
} from "@/src/services/vercel-analytics";

const RANGE_DAYS = 7;

export default async function AnalyticsMiniChart() {
    const config = getAnalyticsConfig();

    if (!config.ok) {
        return (
            <Shell>
                <p className="text-xs text-brand-gris">
                    Analíticas sin configurar ({config.missing.join(", ")}).
                </p>
            </Shell>
        );
    }

    try {
        const [overview, daily] = await Promise.all([
            getOverview(config, RANGE_DAYS),
            getDaily(config, RANGE_DAYS),
        ]);

        return (
            <Shell>
                <div className="grid grid-cols-2 gap-3">
                    <Stat icon={Eye} label="Vistas (7 días)" value={overview.pageviews} />
                    <Stat icon={Users} label="Visitantes (7 días)" value={overview.visitors} />
                </div>

                <div className="mt-5">
                    {daily.length === 0 ? (
                        <p className="py-8 text-center text-xs text-brand-gris">Sin visitas todavía.</p>
                    ) : (
                        <MiniBars points={daily} />
                    )}
                </div>
            </Shell>
        );
    } catch {
        return (
            <Shell>
                <p className="text-xs text-brand-gris">No se pudieron cargar las analíticas ahora mismo.</p>
            </Shell>
        );
    }
}

/** Techo "redondo" para escalar las barras: 1, 2, 2.5, 5 o 10 × una potencia de 10. */
function niceTop(max: number): number {
    if (max <= 0) return 1;
    const pow = 10 ** Math.floor(Math.log10(max));
    for (const m of [1, 2, 2.5, 5, 10]) {
        if (m * pow >= max) return m * pow;
    }
    return 10 * pow;
}

function MiniBars({ points }: { points: DailyPoint[] }) {
    const top = niceTop(Math.max(...points.map((p) => p.pageviews)));

    return (
        <div className="flex h-28 items-end gap-2">
            {points.map((p) => {
                // Vercel devuelve cada día a medianoche UTC: formatear en UTC evita el desfase en Perú (UTC-5).
                const dia = new Date(p.date).toLocaleDateString("es-PE", { weekday: "short", timeZone: "UTC" });
                const fecha = new Date(p.date).toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
                const height = (p.pageviews / top) * 100;

                return (
                    <div
                        key={p.date}
                        tabIndex={0}
                        aria-label={`${dia} ${fecha}: ${p.pageviews} vistas, ${p.visitors} visitantes`}
                        className="group relative flex h-full min-w-0 flex-1 flex-col justify-end gap-1.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-action"
                    >
                        <div className="relative flex-1">
                            <div
                                className="absolute inset-x-0 bottom-0 rounded-t-[4px] bg-brand-charcoal transition-opacity group-hover:opacity-75 group-focus:opacity-75"
                                style={{ height: `${height}%`, minHeight: p.pageviews > 0 ? 2 : 0 }}
                            />
                            <div className="absolute inset-x-0 bottom-0 h-px bg-brand-silver-border" />
                            <div
                                role="tooltip"
                                className="pointer-events-none absolute left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-brand-charcoal px-2 py-1 text-[11px] text-white group-hover:block group-focus:block"
                                style={{ bottom: `calc(${height}% + 6px)` }}
                            >
                                <span className="block text-brand-silver">{dia} {fecha}</span>
                                <span className="font-semibold tabular-nums">{p.pageviews.toLocaleString("es-PE")} vistas</span>
                            </div>
                        </div>
                        <span className="text-center text-[10px] capitalize text-brand-gris" aria-hidden>{dia}</span>
                    </div>
                );
            })}
        </div>
    );
}

function Shell({ children }: { children: React.ReactNode }) {
    return (
        <section className="rounded-xl border border-brand-silver-border bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-brand-charcoal">Tráfico de la tienda</h2>
                <Link
                    href="/admin/analytics"
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-charcoal underline-offset-4 hover:underline"
                >
                    Ver analíticas <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
            </div>
            {children}
        </section>
    );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number }) {
    return (
        <div className="rounded-lg border border-brand-silver-border p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-brand-gris">
                <Icon className="h-3 w-3" aria-hidden /> {label}
            </div>
            <p className="mt-1 text-xl font-bold tabular-nums text-brand-charcoal">{value.toLocaleString("es-PE")}</p>
        </div>
    );
}

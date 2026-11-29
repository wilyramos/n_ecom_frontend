// File: frontend/app/admin/analytics/page.tsx
// Analíticas de la tienda (Vercel Web Analytics). Solo lectura, datos del servidor.

import Link from "next/link";
import { AlertTriangle, Eye, Users, TrendingUp, Settings2 } from "lucide-react";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
    getAnalyticsConfig,
    getDaily,
    getOverview,
    getTop,
    type AnalyticsRange,
    type DailyPoint,
    type TopRow,
} from "@/src/services/vercel-analytics";

interface Props {
    searchParams: Promise<{ range?: string }>;
}

const RANGES: AnalyticsRange[] = [7, 30];

export default async function AdminAnalyticsPage({ searchParams }: Props) {
    const params = await searchParams;
    const range: AnalyticsRange = params.range === "7" ? 7 : 30;

    return (
        <AdminPageWrapper
            title="Analíticas"
            actions={
                <div className="flex items-center gap-1 rounded-lg border border-brand-silver-border p-0.5">
                    {RANGES.map((r) => (
                        <Link
                            key={r}
                            href={`/admin/analytics?range=${r}`}
                            aria-current={range === r ? "page" : undefined}
                            className={cn(
                                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                                range === r
                                    ? "bg-brand-charcoal text-white"
                                    : "text-brand-charcoal/70 hover:bg-brand-silver-border/50"
                            )}
                        >
                            Últimos {r} días
                        </Link>
                    ))}
                </div>
            }
        >
            <AnalyticsContent range={range} />
        </AdminPageWrapper>
    );
}

async function AnalyticsContent({ range }: { range: AnalyticsRange }) {
    const config = getAnalyticsConfig();

    if (!config.ok) {
        return <SetupCard missing={config.missing} />;
    }

    try {
        const [overview, daily, pages, referrers, countries, devices] = await Promise.all([
            getOverview(config, range),
            getDaily(config, range),
            getTop(config, range, "requestPath"),
            getTop(config, range, "referrerHostname"),
            getTop(config, range, "country"),
            getTop(config, range, "deviceType"),
        ]);

        const avgDaily = daily.length ? Math.round(overview.pageviews / daily.length) : 0;

        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Kpi icon={Eye} label="Vistas de página" value={overview.pageviews} />
                    <Kpi icon={Users} label="Visitantes únicos" value={overview.visitors} />
                    <Kpi icon={TrendingUp} label="Promedio diario (vistas)" value={avgDaily} />
                </div>

                <Panel title="Vistas por día" description={`Últimos ${range} días`}>
                    <DailyChart points={daily} />
                </Panel>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Panel title="Páginas más vistas">
                        <RankTable rows={pages} labelHeader="Página" />
                    </Panel>
                    <Panel title="Fuentes de tráfico">
                        <RankTable rows={referrers} labelHeader="Referencia" />
                    </Panel>
                    <Panel title="Países">
                        <RankTable rows={countries} labelHeader="País" />
                    </Panel>
                    <Panel title="Dispositivos">
                        <RankTable rows={devices} labelHeader="Dispositivo" />
                    </Panel>
                </div>

                <p className="text-xs text-brand-gris">
                    Datos de producción de Vercel Web Analytics. Se actualizan cada 5 minutos.
                </p>
            </div>
        );
    } catch (error) {
        return (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1">
                    <p className="font-semibold">No se pudieron cargar las analíticas.</p>
                    <p className="text-xs">{error instanceof Error ? error.message : "Error desconocido"}</p>
                    <p className="text-xs">
                        Revisa que Web Analytics esté activado en el proyecto de Vercel y que el token tenga acceso.
                    </p>
                </div>
            </div>
        );
    }
}

function SetupCard({ missing }: { missing: string[] }) {
    return (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            <div className="flex items-center gap-2 font-semibold">
                <Settings2 className="h-4 w-4" /> Configuración pendiente
            </div>
            <p className="text-xs">
                Faltan estas variables de entorno: <code className="font-mono">{missing.join(", ")}</code>.
            </p>
            <p className="text-xs">
                Añádelas en Vercel (Settings → Environment Variables) y vuelve a desplegar. El
                <code className="mx-1 font-mono">VERCEL_PROJECT_ID</code> está en Settings → General del proyecto.
            </p>
            <Link href="https://vercel.com/dashboard" target="_blank" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Abrir Vercel
            </Link>
        </div>
    );
}

function Kpi({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number }) {
    return (
        <div className="rounded-xl border border-brand-silver-border bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-brand-gris">
                <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-brand-charcoal">{value.toLocaleString("es-PE")}</p>
        </div>
    );
}

function Panel({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <section className="rounded-xl border border-brand-silver-border bg-white p-5">
            <header className="mb-4">
                <h2 className="text-sm font-semibold text-brand-charcoal">{title}</h2>
                {description && <p className="text-xs text-brand-gris">{description}</p>}
            </header>
            {children}
        </section>
    );
}

/** Techo "redondo" para el eje Y: 1, 2, 2.5, 5 o 10 × una potencia de 10. */
function niceTop(max: number): number {
    if (max <= 0) return 1;
    const pow = 10 ** Math.floor(Math.log10(max));
    for (const m of [1, 2, 2.5, 5, 10]) {
        if (m * pow >= max) return m * pow;
    }
    return 10 * pow;
}

function formatFecha(iso: string, opciones: Intl.DateTimeFormatOptions): string {
    // Vercel devuelve cada día a medianoche UTC: formatear en UTC evita desfases de un día.
    return new Date(iso).toLocaleDateString("es-PE", { ...opciones, timeZone: "UTC" });
}

function DailyChart({ points }: { points: DailyPoint[] }) {
    if (points.length === 0) {
        return <p className="py-8 text-center text-sm text-brand-gris">Sin visitas en este periodo.</p>;
    }

    const max = Math.max(...points.map((p) => p.pageviews));
    const top = niceTop(max);
    const total = points.reduce((acc, p) => acc + p.pageviews, 0);
    const avg = Math.round(total / points.length);
    const peak = points.reduce((a, b) => (b.pageviews > a.pageviews ? b : a));
    // Etiquetas espaciadas (máximo ~7) para que no se encimen; siempre se muestra la última fecha.
    const labelEvery = Math.max(1, Math.ceil(points.length / 7));
    const ticks = [top, top / 2, 0];

    return (
        <div className="space-y-4">
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-xs">
                <div>
                    <dt className="text-brand-gris">Total del periodo</dt>
                    <dd className="font-semibold tabular-nums text-brand-charcoal">{total.toLocaleString("es-PE")} vistas</dd>
                </div>
                <div>
                    <dt className="text-brand-gris">Promedio por día</dt>
                    <dd className="font-semibold tabular-nums text-brand-charcoal">{avg.toLocaleString("es-PE")} vistas</dd>
                </div>
                <div>
                    <dt className="text-brand-gris">Día con más vistas</dt>
                    <dd className="font-semibold tabular-nums text-brand-charcoal">
                        {formatFecha(peak.date, { day: "2-digit", month: "2-digit" })} · {peak.pageviews.toLocaleString("es-PE")} vistas
                    </dd>
                </div>
            </dl>

            <div className="flex gap-3">
                <div className="relative h-56 w-10 shrink-0 text-right text-[10px] tabular-nums text-brand-gris">
                    {ticks.map((t) => (
                        <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>
                            {Math.round(t).toLocaleString("es-PE")}
                        </span>
                    ))}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="relative h-56">
                        {ticks.map((t) => (
                            <div
                                key={t}
                                className="absolute inset-x-0 h-px bg-brand-silver-border"
                                style={{ bottom: `${(t / top) * 100}%` }}
                            />
                        ))}

                        <div className="relative flex h-full items-end gap-1">
                            {points.map((p) => {
                                const height = (p.pageviews / top) * 100;
                                const fecha = formatFecha(p.date, { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
                                return (
                                    <div
                                        key={p.date}
                                        tabIndex={0}
                                        className="group relative flex h-full min-w-0 flex-1 items-end justify-center outline-none focus-visible:ring-2 focus-visible:ring-brand-action rounded-sm"
                                        aria-label={`${fecha}: ${p.pageviews} vistas, ${p.visitors} visitantes`}
                                    >
                                        <div
                                            className="w-full max-w-6 rounded-t-[4px] bg-brand-charcoal transition-opacity group-hover:opacity-75 group-focus:opacity-75"
                                            style={{ height: `${height}%`, minHeight: p.pageviews > 0 ? 2 : 0 }}
                                        />
                                        <div
                                            role="tooltip"
                                            className="pointer-events-none absolute left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-brand-charcoal px-2.5 py-1.5 text-[11px] text-white group-hover:block group-focus:block"
                                            style={{ bottom: `calc(${height}% + 6px)` }}
                                        >
                                            <span className="block text-brand-silver">{fecha}</span>
                                            <span className="font-semibold tabular-nums">{p.pageviews.toLocaleString("es-PE")} vistas</span>
                                            <span className="text-brand-silver"> · {p.visitors.toLocaleString("es-PE")} visitantes</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-2 flex gap-1 text-[10px] tabular-nums text-brand-gris">
                        {points.map((p, i) => {
                            const esUltimo = i === points.length - 1;
                            const mostrar = i % labelEvery === 0 || esUltimo;
                            return (
                                <span key={p.date} className="min-w-0 flex-1 text-center" aria-hidden>
                                    {mostrar && formatFecha(p.date, { day: "2-digit", month: "2-digit" })}
                                </span>
                            );
                        })}
                    </div>
                </div>
            </div>

            <details className="group text-xs">
                <summary className="cursor-pointer select-none font-medium text-brand-charcoal underline-offset-4 hover:underline">
                    Ver datos por día
                </summary>
                <div className="mt-3 max-h-64 overflow-auto rounded-md border border-brand-silver-border">
                    <table className="w-full">
                        <thead className="sticky top-0 bg-white text-left text-brand-gris">
                            <tr className="border-b border-brand-silver-border">
                                <th className="px-3 py-1.5 font-medium">Fecha</th>
                                <th className="px-3 py-1.5 text-right font-medium">Vistas</th>
                                <th className="px-3 py-1.5 text-right font-medium">Visitantes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[...points].reverse().map((p) => (
                                <tr key={p.date} className="border-b border-brand-silver-border/60 last:border-0">
                                    <td className="px-3 py-1.5 text-brand-charcoal">
                                        {formatFecha(p.date, { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })}
                                    </td>
                                    <td className="px-3 py-1.5 text-right tabular-nums">{p.pageviews.toLocaleString("es-PE")}</td>
                                    <td className="px-3 py-1.5 text-right tabular-nums">{p.visitors.toLocaleString("es-PE")}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
        </div>
    );
}

function RankTable({ rows, labelHeader }: { rows: TopRow[]; labelHeader: string }) {
    if (rows.length === 0) {
        return <p className="py-6 text-center text-xs text-brand-gris">Sin datos.</p>;
    }
    return (
        <table className="w-full text-xs">
            <thead>
                <tr className="border-b border-brand-silver-border text-left text-brand-gris">
                    <th className="py-1.5 font-medium">{labelHeader}</th>
                    <th className="py-1.5 text-right font-medium">Vistas</th>
                    <th className="py-1.5 text-right font-medium">Visitantes</th>
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => (
                    <tr key={row.key} className="border-b border-brand-silver-border/60 last:border-0">
                        <td className="max-w-[240px] truncate py-1.5 text-brand-charcoal" title={row.key}>{row.key}</td>
                        <td className="py-1.5 text-right tabular-nums">{row.pageviews.toLocaleString("es-PE")}</td>
                        <td className="py-1.5 text-right tabular-nums">{row.visitors.toLocaleString("es-PE")}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

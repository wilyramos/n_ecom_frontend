// File: frontend/src/modules/dashboard/components/PendientesHoy.tsx
//
// Bloque "Pendientes de hoy" del dashboard admin. Usa el resumen de
// GET /api/notificaciones (el mismo que alimenta la campana del navbar).

import Link from "next/link";
import { differenceInCalendarDays } from "date-fns";
import {
    AlertTriangle,
    ArrowUpRight,
    CheckCircle2,
    MessageSquareWarning,
    PackageX,
    ShoppingBag,
    type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { obtenerNotificaciones } from "@/src/modules/notificaciones/actions/obtener-notificaciones";

type Tono = "normal" | "alerta" | "critico";

interface Tarjeta {
    titulo: string;
    valor: number;
    detalle: string;
    href: string;
    icono: LucideIcon;
    tono: Tono;
}

const TONOS: Record<Tono, { icono: string; valor: string; borde: string }> = {
    normal: { icono: "bg-blue-50 text-blue-600", valor: "text-zinc-900", borde: "border-zinc-200" },
    alerta: { icono: "bg-amber-50 text-amber-600", valor: "text-amber-700", borde: "border-amber-200" },
    critico: { icono: "bg-rose-50 text-rose-600", valor: "text-rose-700", borde: "border-rose-200" },
};

/** "hoy", "hace 1 día", "hace 3 días" */
function antiguedad(iso: string | null | undefined): string | null {
    if (!iso) return null;
    const dias = differenceInCalendarDays(new Date(), new Date(iso));
    if (dias <= 0) return "hoy";
    return dias === 1 ? "hace 1 día" : `hace ${dias} días`;
}

export default async function PendientesHoy() {
    const data = await obtenerNotificaciones();

    if (!data) {
        return (
            <section className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-500">
                No se pudieron cargar los pendientes.
            </section>
        );
    }

    const r = data.resumen;
    const desdePedido = antiguedad(r.pedidoMasAntiguo);
    const desdeReclamo = antiguedad(r.reclamoMasAntiguo);
    const diasReclamo = r.reclamoMasAntiguo
        ? differenceInCalendarDays(new Date(), new Date(r.reclamoMasAntiguo))
        : 0;

    const tarjetas: Tarjeta[] = [
        {
            titulo: "Pedidos por preparar",
            valor: r.pedidosPorPreparar,
            detalle:
                r.pedidosPorPreparar > 0
                    ? `Pagados y esperando envío${desdePedido ? ` · el más antiguo ${desdePedido}` : ""}`
                    : "Nada por preparar",
            href: "/admin/pedidos?status=processing",
            icono: ShoppingBag,
            tono: "normal",
        },
        {
            titulo: "Pagados sin stock",
            valor: r.pedidosSinStock,
            detalle: r.pedidosSinStock > 0 ? "Requieren revisión manual" : "Sin incidencias",
            href: "/admin/pedidos?status=paid_but_out_of_stock",
            icono: AlertTriangle,
            tono: r.pedidosSinStock > 0 ? "critico" : "normal",
        },
        {
            titulo: "Reclamos pendientes",
            valor: r.reclamosPendientes,
            detalle:
                r.reclamosPendientes > 0
                    ? `Sin responder${desdeReclamo ? ` · el más antiguo llegó ${desdeReclamo}` : ""}`
                    : "Libro de reclamaciones al día",
            href: "/admin/claims",
            icono: MessageSquareWarning,
            // Rojo cuando el más antiguo ya lleva una semana o más
            tono: r.reclamosPendientes === 0 ? "normal" : diasReclamo >= 7 ? "critico" : "alerta",
        },
    ];

    if (r.incluyeStock !== false) {
        tarjetas.push({
            titulo: "Stock",
            valor: r.stockAgotado,
            detalle:
                r.stockAgotado + r.stockBajo > 0
                    ? `${r.stockAgotado} agotados · ${r.stockBajo} con stock bajo`
                    : "Todo con stock suficiente",
            href: r.stockAgotado > 0 ? "/admin/inventario?estado=agotado" : "/admin/inventario?estado=bajo",
            icono: PackageX,
            tono: r.stockAgotado > 0 ? "critico" : r.stockBajo > 0 ? "alerta" : "normal",
        });
    }

    const totalPendientes =
        r.pedidosPorPreparar + r.pedidosSinStock + r.reclamosPendientes + (r.incluyeStock !== false ? r.stockAgotado : 0);

    return (
        <section className="space-y-2.5">
            <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-zinc-900">Pendientes de hoy</h2>
                {totalPendientes === 0 && (
                    <span className="flex items-center gap-1 text-xs text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Todo al día
                    </span>
                )}
            </div>

            <div
                className={cn(
                    "grid grid-cols-1 gap-2.5 sm:grid-cols-2",
                    tarjetas.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3"
                )}
            >
                {tarjetas.map((t) => {
                    const tono = TONOS[t.tono];
                    const Icono = t.icono;
                    return (
                        <Link
                            key={t.titulo}
                            href={t.href}
                            className={cn(
                                "group flex items-start gap-3 rounded-xl border bg-white p-3.5 transition-colors hover:bg-zinc-50",
                                t.valor > 0 ? tono.borde : "border-zinc-200"
                            )}
                        >
                            <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", tono.icono)}>
                                <Icono className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-2">
                                    <span className="truncate text-xs font-medium text-zinc-500">{t.titulo}</span>
                                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-300 transition-colors group-hover:text-zinc-600" />
                                </span>
                                <span
                                    className={cn(
                                        "block text-2xl font-semibold tabular-nums leading-tight",
                                        t.valor > 0 ? tono.valor : "text-zinc-300"
                                    )}
                                >
                                    {t.valor}
                                </span>
                                <span className="block truncate text-[11px] text-zinc-500">{t.detalle}</span>
                            </span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";
import {
    AlertTriangle,
    Bell,
    CheckCheck,
    MessageSquareWarning,
    PackageX,
    PackageMinus,
    RefreshCw,
    ShoppingBag,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { obtenerNotificaciones } from "../actions/obtener-notificaciones";
import type { Notificacion, RespuestaNotificaciones, TipoNotificacion } from "../types";

/** Cada cuánto se consultan (solo con la pestaña visible). */
const INTERVALO_MS = 60_000;
const CLAVE_VISTAS = "neoshop-admin-notificaciones-vistas";
const MAX_VISTAS = 300;

const ICONOS: Record<TipoNotificacion, { icono: typeof Bell; clase: string }> = {
    pedido: { icono: ShoppingBag, clase: "bg-blue-50 text-blue-600" },
    pedido_sin_stock: { icono: AlertTriangle, clase: "bg-rose-50 text-rose-600" },
    reclamo: { icono: MessageSquareWarning, clase: "bg-amber-50 text-amber-600" },
    stock_agotado: { icono: PackageX, clase: "bg-rose-50 text-rose-600" },
    stock_bajo: { icono: PackageMinus, clase: "bg-amber-50 text-amber-600" },
};

function leerVistas(): Set<string> {
    try {
        const raw = localStorage.getItem(CLAVE_VISTAS);
        return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
        return new Set();
    }
}

function guardarVistas(vistas: Set<string>) {
    try {
        localStorage.setItem(CLAVE_VISTAS, JSON.stringify([...vistas].slice(-MAX_VISTAS)));
    } catch {
        /* almacenamiento lleno o bloqueado: no es crítico */
    }
}

function tiempoRelativo(iso: string) {
    try {
        return formatDistanceToNowStrict(new Date(iso), { addSuffix: true, locale: es });
    } catch {
        return "";
    }
}

export function AdminNotificaciones() {
    const [open, setOpen] = useState(false);
    const [data, setData] = useState<RespuestaNotificaciones | null>(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(false);
    const [vistas, setVistas] = useState<Set<string>>(new Set());

    useEffect(() => setVistas(leerVistas()), []);

    const cargar = useCallback(async () => {
        setCargando(true);
        const res = await obtenerNotificaciones();
        setCargando(false);
        if (res) {
            setData(res);
            setError(false);
        } else {
            setError(true);
        }
    }, []);

    // Primera carga + consulta periódica mientras la pestaña está visible
    useEffect(() => {
        cargar();
        const intervalo = setInterval(() => {
            if (document.visibilityState === "visible") cargar();
        }, INTERVALO_MS);
        const alVolver = () => {
            if (document.visibilityState === "visible") cargar();
        };
        document.addEventListener("visibilitychange", alVolver);
        return () => {
            clearInterval(intervalo);
            document.removeEventListener("visibilitychange", alVolver);
        };
    }, [cargar]);

    const items = useMemo(() => data?.items ?? [], [data]);
    const noLeidas = items.filter((n) => !vistas.has(n.id)).length;

    const marcar = useCallback((ids: string[]) => {
        setVistas((prev) => {
            const next = new Set(prev);
            ids.forEach((id) => next.add(id));
            guardarVistas(next);
            return next;
        });
    }, []);

    const onOpenChange = (abierto: boolean) => {
        setOpen(abierto);
        if (abierto) cargar();
    };

    const resumen = data?.resumen;
    const chips = resumen
        ? [
              { n: resumen.pedidosPorPreparar, label: "por preparar", href: "/admin/pedidos?status=processing" },
              { n: resumen.pedidosSinStock, label: "sin stock", href: "/admin/pedidos?status=paid_but_out_of_stock" },
              { n: resumen.reclamosPendientes, label: resumen.reclamosPendientes === 1 ? "reclamo" : "reclamos", href: "/admin/claims" },
          ].filter((c) => c.n > 0)
        : [];

    return (
        <Popover open={open} onOpenChange={onOpenChange}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className="relative flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
                    aria-label={noLeidas > 0 ? `Notificaciones: ${noLeidas} sin leer` : "Notificaciones"}
                >
                    <Bell className="h-4 w-4 stroke-[1.8]" />
                    {noLeidas > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                            {noLeidas > 9 ? "9+" : noLeidas}
                        </span>
                    )}
                </button>
            </PopoverTrigger>

            <PopoverContent align="end" sideOffset={8} className="w-[22rem] max-w-[calc(100vw-1rem)] p-0 overflow-hidden">
                {/* Encabezado */}
                <div className="flex items-center justify-between border-b border-zinc-100 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-900">Notificaciones</span>
                        {noLeidas > 0 && (
                            <span className="rounded-full bg-zinc-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                {noLeidas}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1">
                        {noLeidas > 0 && (
                            <button
                                type="button"
                                onClick={() => marcar(items.map((n) => n.id))}
                                className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                            >
                                <CheckCheck className="h-3.5 w-3.5" />
                                Marcar leídas
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={cargar}
                            aria-label="Actualizar"
                            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                        >
                            <RefreshCw className={cn("h-3.5 w-3.5", cargando && "animate-spin")} />
                        </button>
                    </div>
                </div>

                {/* Resumen */}
                {chips.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-b border-zinc-100 bg-zinc-50/60 px-3 py-2">
                        {chips.map((c) => (
                            <Link
                                key={c.label}
                                href={c.href}
                                onClick={() => setOpen(false)}
                                className="rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[11px] text-zinc-700 transition-colors hover:border-zinc-400"
                            >
                                <span className="font-semibold">{c.n}</span> {c.label}
                            </Link>
                        ))}
                    </div>
                )}

                {/* Lista */}
                <div className="max-h-[22rem] overflow-y-auto">
                    {error && !data ? (
                        <p className="px-4 py-8 text-center text-xs text-zinc-500">
                            No se pudieron cargar las notificaciones.
                        </p>
                    ) : !data ? (
                        <p className="px-4 py-8 text-center text-xs text-zinc-400">Cargando…</p>
                    ) : items.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                            <CheckCheck className="h-6 w-6 text-emerald-500" />
                            <p className="text-xs text-zinc-500">Todo al día. No hay nada pendiente.</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-zinc-100">
                            {items.map((n) => (
                                <ItemNotificacion
                                    key={n.id}
                                    n={n}
                                    leida={vistas.has(n.id)}
                                    onClick={() => {
                                        marcar([n.id]);
                                        setOpen(false);
                                    }}
                                />
                            ))}
                        </ul>
                    )}
                </div>

                {/* Pie */}
                <div className="grid grid-cols-2 border-t border-zinc-100 text-center text-xs font-medium">
                    <Link
                        href="/admin/pedidos"
                        onClick={() => setOpen(false)}
                        className="py-2.5 text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                    >
                        Ver pedidos
                    </Link>
                    <Link
                        href="/admin/inventario"
                        onClick={() => setOpen(false)}
                        className="border-l border-zinc-100 py-2.5 text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                    >
                        Ver inventario
                    </Link>
                </div>
            </PopoverContent>
        </Popover>
    );
}

function ItemNotificacion({ n, leida, onClick }: { n: Notificacion; leida: boolean; onClick: () => void }) {
    const { icono: Icono, clase } = ICONOS[n.tipo] ?? ICONOS.pedido;
    const esStock = n.tipo === "stock_agotado" || n.tipo === "stock_bajo";

    return (
        <li>
            <Link
                href={n.href}
                onClick={onClick}
                className={cn(
                    "flex items-start gap-3 px-3 py-2.5 transition-colors hover:bg-zinc-50",
                    !leida && "bg-blue-50/40"
                )}
            >
                <span className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", clase)}>
                    <Icono className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-xs text-zinc-900", leida ? "font-medium" : "font-semibold")}>
                        {n.titulo}
                    </span>
                    <span className="block truncate text-[11px] text-zinc-500">{n.mensaje}</span>
                    {!esStock && (
                        <span className="block pt-0.5 text-[10px] text-zinc-400">{tiempoRelativo(n.fecha)}</span>
                    )}
                </span>
                {!leida && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-hidden />}
            </Link>
        </li>
    );
}

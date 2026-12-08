"use client";

// File: frontend/src/modules/resenas/components/AdminResenasClient.tsx

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Search, Star, Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { FiltrosResenas, Resena, RespuestaResenasAdmin } from "../types";
import {
    actualizarResenaAction,
    eliminarResenaAction,
    importarResenasAction,
    ordenarResenasAction,
} from "../actions/resenas.actions";
import ImportarResenasDialog, { EstrellasEditables } from "./ImportarResenasDialog";
import ResenaFormDialog from "./ResenaFormDialog";
import { RESENAS_INICIALES } from "../data/resenas-iniciales";
import { fechaRelativa } from "../lib/parsear-google";

const SELECT = "h-8 rounded-md border border-zinc-200 bg-white px-2 text-xs text-zinc-700";

const hace = (iso: string) => {
    try {
        return formatDistanceToNowStrict(new Date(iso), { addSuffix: true, locale: es });
    } catch {
        return "";
    }
};

const iniciales = (nombre: string) =>
    nombre
        .split(/\s+/)
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

function Avatar({ r }: { r: Pick<Resena, "autor" | "foto"> }) {
    const [error, setError] = useState(false);
    if (r.foto && !error) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- avatar de 32px de Google
            <img
                src={r.foto}
                alt=""
                className="h-8 w-8 shrink-0 rounded-full object-cover"
                onError={() => setError(true)}
                referrerPolicy="no-referrer"
            />
        );
    }
    return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-600">
            {iniciales(r.autor)}
        </span>
    );
}

interface Props {
    respuesta: RespuestaResenasAdmin;
    visibles: Resena[];
    filtros: FiltrosResenas;
}

export default function AdminResenasClient({ respuesta, visibles, filtros }: Props) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();
    const [busqueda, setBusqueda] = useState(filtros.q ?? "");
    const [portada, setPortada] = useState<Resena[]>(visibles);
    const [ocupado, setOcupado] = useState<string | null>(null);

    useEffect(() => setPortada(visibles), [visibles]);

    const setFiltro = (clave: string, valor?: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (valor) params.set(clave, valor);
        else params.delete(clave);
        if (clave !== "page") params.delete("page");
        startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
    };

    // Búsqueda con espera para no recargar en cada tecla
    useEffect(() => {
        if ((filtros.q ?? "") === busqueda) return;
        const t = setTimeout(() => setFiltro("q", busqueda.trim() || undefined), 400);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [busqueda]);

    const actualizar = async (r: Resena, cambios: Parameters<typeof actualizarResenaAction>[1], aviso?: string) => {
        setOcupado(r._id);
        const res = await actualizarResenaAction(r._id, cambios);
        setOcupado(null);
        if (!res.success) {
            toast.error(res.message);
            return;
        }
        if (aviso) toast.success(aviso);
        router.refresh();
    };

    const eliminar = async (r: Resena) => {
        if (!confirm(`¿Eliminar el comentario de ${r.autor}? Si lo vuelves a pegar desde Google, se importará de nuevo.`)) return;
        setOcupado(r._id);
        const res = await eliminarResenaAction(r._id);
        setOcupado(null);
        if (!res.success) {
            toast.error(res.message);
            return;
        }
        toast.success(res.message);
        router.refresh();
    };

    const mover = async (indice: number, delta: -1 | 1) => {
        const destino = indice + delta;
        if (destino < 0 || destino >= portada.length) return;
        const nueva = [...portada];
        [nueva[indice], nueva[destino]] = [nueva[destino], nueva[indice]];
        setPortada(nueva);
        const res = await ordenarResenasAction(nueva.map((r) => r._id));
        if (!res.success) {
            toast.error(res.message);
            setPortada(portada);
        }
    };

    const cargarIniciales = () => {
        startTransition(async () => {
            const ahora = new Date();
            const res = await importarResenasAction(
                RESENAS_INICIALES.map((r) => ({
                    autor: r.autor,
                    texto: r.texto.replace(/…$/, ""),
                    estrellas: 5,
                    fecha: (fechaRelativa(r.fechaTexto, ahora) ?? ahora).toISOString(),
                    foto: r.foto,
                    visible: true,
                }))
            );
            if (!res.success) {
                toast.error(res.message);
                return;
            }
            toast.success(res.message);
            router.refresh();
        });
    };

    const { data, pagination, resumen } = respuesta;

    return (
        <div className="space-y-3">
            {/* Resumen + acciones */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-500">
                    <span>
                        <strong className="text-sm text-zinc-900">{resumen.total}</strong> comentarios
                    </span>
                    <span>
                        <strong className="text-sm text-zinc-900">{resumen.visibles}</strong> en la portada
                    </span>
                    {resumen.total > 0 && (
                        <span className="flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            <strong className="text-sm text-zinc-900">{resumen.promedio.toFixed(1)}</strong> promedio
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {resumen.total === 0 && (
                        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" onClick={cargarIniciales} disabled={isPending}>
                            <Download className="h-3.5 w-3.5" />
                            Cargar los {RESENAS_INICIALES.length} comentarios actuales de la web
                        </Button>
                    )}
                    <ResenaFormDialog />
                    <ImportarResenasDialog />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_340px]">
                {/* Todos los comentarios */}
                <section className="rounded-xl border border-zinc-200 bg-white">
                    <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 p-3">
                        <div className="relative min-w-[180px] flex-1">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                            <input
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                placeholder="Buscar por nombre o texto…"
                                className="h-8 w-full rounded-md border border-zinc-200 pl-8 pr-2 text-xs outline-none focus:border-zinc-400"
                            />
                        </div>
                        <select className={SELECT} value={filtros.estrellas ?? ""} onChange={(e) => setFiltro("estrellas", e.target.value)} aria-label="Estrellas">
                            <option value="">Todas las estrellas</option>
                            {[5, 4, 3, 2, 1].map((n) => (
                                <option key={n} value={n}>
                                    {n} {n === 1 ? "estrella" : "estrellas"}
                                </option>
                            ))}
                        </select>
                        <select className={SELECT} value={filtros.visible ?? ""} onChange={(e) => setFiltro("visible", e.target.value)} aria-label="Estado">
                            <option value="">Visibles y ocultos</option>
                            <option value="true">En la portada</option>
                            <option value="false">Ocultos</option>
                        </select>
                        <select className={SELECT} value={filtros.conTexto ?? ""} onChange={(e) => setFiltro("conTexto", e.target.value)} aria-label="Texto">
                            <option value="">Con y sin texto</option>
                            <option value="true">Con texto</option>
                            <option value="false">Solo calificación</option>
                        </select>
                        <select className={SELECT} value={filtros.orden} onChange={(e) => setFiltro("orden", e.target.value === "recientes" ? undefined : e.target.value)} aria-label="Orden">
                            <option value="recientes">Más recientes</option>
                            <option value="antiguas">Más antiguos</option>
                            <option value="estrellas_desc">Más estrellas</option>
                            <option value="estrellas_asc">Menos estrellas</option>
                        </select>
                        {isPending && <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />}
                    </div>

                    {data.length === 0 ? (
                        <p className="px-4 py-12 text-center text-xs text-zinc-500">
                            {resumen.total === 0
                                ? "Todavía no hay comentarios. Usa \"Importar desde Google\" para pegarlos."
                                : "Ningún comentario coincide con los filtros."}
                        </p>
                    ) : (
                        <ul className="divide-y divide-zinc-100">
                            {data.map((r) => (
                                <li key={r._id} className={cn("flex gap-3 p-3", ocupado === r._id && "opacity-60")}>
                                    <Avatar r={r} />
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span className="text-xs font-semibold text-zinc-900">{r.autor}</span>
                                            <span className="text-[11px] text-zinc-400">{hace(r.fecha)}</span>
                                            {r.visible && (
                                                <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                    En la portada
                                                </span>
                                            )}
                                        </div>
                                        <EstrellasEditables
                                            valor={r.estrellas}
                                            onChange={(n) => n !== r.estrellas && actualizar(r, { estrellas: n })}
                                        />
                                        {r.texto ? (
                                            <p className="line-clamp-3 whitespace-pre-line text-xs text-zinc-700">{r.texto}</p>
                                        ) : (
                                            <p className="text-xs italic text-zinc-400">Sin texto (solo calificación)</p>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                                        <Button
                                            variant={r.visible ? "outline" : "default"}
                                            size="sm"
                                            className="h-7 gap-1 px-2 text-[11px]"
                                            disabled={ocupado === r._id}
                                            onClick={() =>
                                                actualizar(r, { visible: !r.visible }, r.visible ? "Ocultado de la portada." : "Agregado a la portada.")
                                            }
                                        >
                                            {r.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                            {r.visible ? "Ocultar" : "Mostrar"}
                                        </Button>
                                        <div className="flex items-center gap-0.5">
                                            <ResenaFormDialog resena={r} />
                                            <button
                                            type="button"
                                            onClick={() => eliminar(r)}
                                            disabled={ocupado === r._id}
                                            className="rounded p-1 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                                            aria-label={`Eliminar comentario de ${r.autor}`}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-zinc-100 px-3 py-2 text-xs text-zinc-500">
                            <span>
                                Página {pagination.page} de {pagination.totalPages} · {pagination.total} resultados
                            </span>
                            <div className="flex gap-1.5">
                                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={pagination.page <= 1} onClick={() => setFiltro("page", String(pagination.page - 1))}>
                                    Anterior
                                </Button>
                                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={pagination.page >= pagination.totalPages} onClick={() => setFiltro("page", String(pagination.page + 1))}>
                                    Siguiente
                                </Button>
                            </div>
                        </div>
                    )}
                </section>

                {/* Orden de la portada */}
                <aside className="h-fit rounded-xl border border-zinc-200 bg-white xl:sticky xl:top-20">
                    <div className="border-b border-zinc-100 px-3 py-2.5">
                        <h2 className="text-xs font-semibold text-zinc-900">Orden en la portada ({portada.length})</h2>
                        <p className="text-[11px] text-zinc-500">Así aparecen en el carrusel de la tienda.</p>
                    </div>
                    {portada.length === 0 ? (
                        <p className="px-3 py-8 text-center text-[11px] text-zinc-400">
                            No hay comentarios en la portada. Mientras tanto, la tienda muestra los comentarios de siempre.
                        </p>
                    ) : (
                        <ol className="max-h-[70vh] divide-y divide-zinc-100 overflow-y-auto">
                            {portada.map((r, i) => (
                                <li key={r._id} className="flex items-center gap-2 px-3 py-2">
                                    <span className="w-5 shrink-0 text-right text-[11px] tabular-nums text-zinc-400">{i + 1}</span>
                                    <Avatar r={r} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-xs font-medium text-zinc-900">{r.autor}</span>
                                        <span className="block truncate text-[11px] text-zinc-500">{r.texto || "Solo calificación"}</span>
                                    </span>
                                    <span className="flex shrink-0 flex-col">
                                        <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} className="rounded p-0.5 text-zinc-400 hover:text-zinc-900 disabled:opacity-30" aria-label="Subir">
                                            <ArrowUp className="h-3.5 w-3.5" />
                                        </button>
                                        <button type="button" onClick={() => mover(i, 1)} disabled={i === portada.length - 1} className="rounded p-0.5 text-zinc-400 hover:text-zinc-900 disabled:opacity-30" aria-label="Bajar">
                                            <ArrowDown className="h-3.5 w-3.5" />
                                        </button>
                                    </span>
                                </li>
                            ))}
                        </ol>
                    )}
                </aside>
            </div>
        </div>
    );
}

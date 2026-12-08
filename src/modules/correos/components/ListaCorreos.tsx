"use client";

// File: frontend/src/modules/correos/components/ListaCorreos.tsx

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";
import { Mail, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminCardWrapper } from "@/src/components/admin/layout/admin-card-wrapper";
import type { CorreoResumen } from "../types";
import { eliminarCorreoAction } from "../actions/correos.actions";

const hace = (iso?: string) => (iso ? formatDistanceToNowStrict(new Date(iso), { addSuffix: true, locale: es }) : "");

export default function ListaCorreos({ correos }: { correos: CorreoResumen[] }) {
    const router = useRouter();
    const [borrando, setBorrando] = useState<string | null>(null);

    const eliminar = async (c: CorreoResumen) => {
        if (!confirm(`¿Eliminar "${c.nombre}"?`)) return;
        setBorrando(c._id);
        const res = await eliminarCorreoAction(c._id);
        setBorrando(null);
        if (!res.success) {
            toast.error(res.message);
            return;
        }
        toast.success(res.message);
        router.refresh();
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3">
                <div>
                    <h1 className="text-sm font-semibold text-zinc-900">Correos</h1>
                    <p className="text-xs text-zinc-500">Crea correos con el diseño de la marca y envíate una prueba para revisarlos.</p>
                </div>
                <Link href="/admin/correos/nuevo" className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
                    <Plus className="h-3.5 w-3.5" /> Nuevo correo
                </Link>
            </div>

            <AdminCardWrapper padding="none">
                {correos.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
                        <Mail className="h-7 w-7 text-zinc-300" />
                        <p className="text-sm font-medium text-zinc-700">Todavía no hay correos</p>
                        <p className="text-xs text-zinc-500">Crea el primero: verás cómo queda mientras lo escribes.</p>
                        <Link href="/admin/correos/nuevo" className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
                            <Plus className="h-3.5 w-3.5" /> Nuevo correo
                        </Link>
                    </div>
                ) : (
                    <ul className="divide-y divide-zinc-100">
                        {correos.map((c) => (
                            <li key={c._id} className={borrando === c._id ? "opacity-50" : ""}>
                                <div className="flex items-center gap-3 px-4 py-3">
                                    <Link href={`/admin/correos/${c._id}`} className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-semibold text-zinc-900">{c.nombre}</p>
                                        <p className="truncate text-xs text-zinc-500">{c.asunto}</p>
                                        <p className="mt-0.5 text-[11px] text-zinc-400">
                                            Editado {hace(c.updatedAt)}
                                            {c.ultimaPruebaAt && ` · última prueba ${hace(c.ultimaPruebaAt)}`}
                                        </p>
                                    </Link>
                                    <span className="hidden shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 sm:inline">
                                        {c.estado === "enviado" ? "Enviado" : "Borrador"}
                                    </span>
                                    <Link href={`/admin/correos/${c._id}`} title="Editar" className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900">
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Link>
                                    <button type="button" title="Eliminar" onClick={() => eliminar(c)} disabled={borrando === c._id} className="rounded p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600">
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </AdminCardWrapper>
        </div>
    );
}

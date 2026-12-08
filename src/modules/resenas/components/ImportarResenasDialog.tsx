"use client";

// File: frontend/src/modules/resenas/components/ImportarResenasDialog.tsx
//
// Pegar lo copiado de Google Maps → vista previa editable → guardar.

import { useMemo, useState, useTransition } from "react";
import { ClipboardPaste, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { parsearResenasGoogle, type ResenaParseada } from "../lib/parsear-google";
import { importarResenasAction } from "../actions/resenas.actions";

interface Fila extends ResenaParseada {
    incluir: boolean;
    visible: boolean;
}

export function EstrellasEditables({
    valor,
    onChange,
    tamano = "h-3.5 w-3.5",
}: {
    valor: number;
    onChange: (n: number) => void;
    tamano?: string;
}) {
    return (
        <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Estrellas">
            {[1, 2, 3, 4, 5].map((n) => (
                <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={valor === n}
                    aria-label={`${n} estrella${n > 1 ? "s" : ""}`}
                    onClick={() => onChange(n)}
                    className="p-0.5"
                >
                    <Star className={cn(tamano, n <= valor ? "fill-amber-400 text-amber-400" : "text-zinc-300")} />
                </button>
            ))}
        </div>
    );
}

export default function ImportarResenasDialog() {
    const [open, setOpen] = useState(false);
    const [texto, setTexto] = useState("");
    const [filas, setFilas] = useState<Fila[] | null>(null);
    const [isPending, startTransition] = useTransition();

    const reiniciar = () => {
        setTexto("");
        setFilas(null);
    };

    const analizar = () => {
        const resultado = parsearResenasGoogle(texto);
        if (resultado.length === 0) {
            toast.error(
                "No se encontraron comentarios. Copia desde la pestaña \"Reseñas\" de tu ficha en Google Maps, incluyendo el nombre y la fecha (\"hace 2 días\")."
            );
            return;
        }
        // Por defecto: se incluyen todos y se muestran en la portada los de 4-5 estrellas con texto
        setFilas(resultado.map((r) => ({ ...r, incluir: true, visible: r.estrellas >= 4 && r.texto.length > 0 })));
    };

    const actualizar = (i: number, cambios: Partial<Fila>) =>
        setFilas((prev) => prev && prev.map((f, idx) => (idx === i ? { ...f, ...cambios } : f)));

    const seleccionadas = useMemo(() => (filas ?? []).filter((f) => f.incluir), [filas]);

    const guardar = () => {
        if (seleccionadas.length === 0) {
            toast.error("No hay comentarios seleccionados.");
            return;
        }
        startTransition(async () => {
            const res = await importarResenasAction(
                seleccionadas.map((f) => ({
                    autor: f.autor,
                    texto: f.texto,
                    estrellas: f.estrellas,
                    fecha: f.fecha,
                    respuesta: f.respuesta,
                    visible: f.visible,
                }))
            );
            if (!res.success) {
                toast.error(res.message);
                return;
            }
            toast.success(res.message);
            setOpen(false);
            reiniciar();
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(o) => {
                setOpen(o);
                if (!o) reiniciar();
            }}
        >
            <DialogTrigger asChild>
                <Button size="sm" className="h-8 gap-1.5 text-xs">
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    Importar desde Google
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[720px] max-h-[90dvh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-base font-bold text-zinc-900">Importar comentarios de Google</DialogTitle>
                    <DialogDescription className="text-xs text-zinc-500">
                        {filas
                            ? "Revisa los comentarios encontrados. Google no copia las estrellas: ajústalas si alguno no es de 5."
                            : "En Google Maps abre tu ficha → pestaña \"Reseñas\" → ordena por \"Más recientes\". Selecciona los comentarios con el mouse, cópialos (Ctrl+C) y pégalos aquí (Ctrl+V)."}
                    </DialogDescription>
                </DialogHeader>

                {!filas ? (
                    <Textarea
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        placeholder={"Pega aquí lo copiado de Google Maps…\n\nEjemplo:\nBrenda Huallpa\n3 reseñas\nhace 2 días\nExcelente atención al cliente!"}
                        className="min-h-[260px] font-mono text-xs"
                        autoFocus
                    />
                ) : (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-zinc-500">
                            <span>
                                {filas.length} encontrados · {seleccionadas.length} seleccionados ·{" "}
                                {seleccionadas.filter((f) => f.visible).length} irán a la portada
                            </span>
                            <span className="flex gap-3">
                                <button
                                    type="button"
                                    className="font-semibold hover:text-zinc-900"
                                    onClick={() => setFilas((p) => p && p.map((f) => ({ ...f, incluir: true })))}
                                >
                                    Seleccionar todos
                                </button>
                                <button
                                    type="button"
                                    className="font-semibold hover:text-zinc-900"
                                    onClick={() => setFilas((p) => p && p.map((f) => ({ ...f, incluir: false })))}
                                >
                                    Ninguno
                                </button>
                            </span>
                        </div>

                        <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
                            {filas.map((f, i) => (
                                <li key={i} className={cn("flex gap-3 p-3", !f.incluir && "opacity-50")}>
                                    <Checkbox
                                        checked={f.incluir}
                                        onCheckedChange={(v) => actualizar(i, { incluir: v === true })}
                                        aria-label={`Incluir comentario de ${f.autor}`}
                                        className="mt-0.5"
                                    />
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-xs font-semibold text-zinc-900">{f.autor}</span>
                                            <span className="text-[11px] text-zinc-400">{f.fechaTexto}</span>
                                        </div>
                                        <EstrellasEditables valor={f.estrellas} onChange={(n) => actualizar(i, { estrellas: n })} />
                                        {f.texto ? (
                                            <p className="line-clamp-3 whitespace-pre-line text-xs text-zinc-700">{f.texto}</p>
                                        ) : (
                                            <p className="text-xs italic text-zinc-400">Sin texto (solo calificación)</p>
                                        )}
                                        {f.respuesta && (
                                            <p className="line-clamp-2 border-l-2 border-zinc-200 pl-2 text-[11px] text-zinc-500">
                                                Respuesta: {f.respuesta}
                                            </p>
                                        )}
                                        <label className="flex w-fit cursor-pointer items-center gap-1.5 pt-0.5 text-[11px] text-zinc-600">
                                            <Checkbox
                                                checked={f.visible}
                                                onCheckedChange={(v) => actualizar(i, { visible: v === true })}
                                                disabled={!f.incluir}
                                            />
                                            Mostrar en la portada
                                        </label>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <p className="text-[11px] text-zinc-400">
                            Los comentarios que ya estaban guardados se omiten automáticamente.
                        </p>
                    </div>
                )}

                <DialogFooter className="gap-2 sm:gap-2">
                    {filas ? (
                        <>
                            <Button variant="outline" size="sm" onClick={() => setFilas(null)} disabled={isPending}>
                                Volver a pegar
                            </Button>
                            <Button size="sm" onClick={guardar} disabled={isPending || seleccionadas.length === 0} className="gap-1.5">
                                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                Guardar {seleccionadas.length} comentario{seleccionadas.length === 1 ? "" : "s"}
                            </Button>
                        </>
                    ) : (
                        <Button size="sm" onClick={analizar} disabled={!texto.trim()}>
                            Analizar texto
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

"use client";

// File: frontend/src/modules/resenas/components/ResenaFormDialog.tsx
//
// Editar un comentario (nombre, foto, estrellas, fecha, texto, respuesta y si va en la
// portada) o agregar uno a mano.

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Resena } from "../types";
import { actualizarResenaAction, importarResenasAction } from "../actions/resenas.actions";
import { EstrellasEditables } from "./ImportarResenasDialog";

interface Props {
    /** Sin resena: modo "agregar" */
    resena?: Resena;
}

/** yyyy-mm-dd en hora local */
const aFechaInput = (iso?: string) => {
    const d = iso ? new Date(iso) : new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const iniciales = (nombre: string) =>
    nombre
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "?";

export default function ResenaFormDialog({ resena }: Props) {
    const router = useRouter();
    const editando = Boolean(resena);
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const [autor, setAutor] = useState("");
    const [foto, setFoto] = useState("");
    const [fotoError, setFotoError] = useState(false);
    const [estrellas, setEstrellas] = useState(5);
    const [fecha, setFecha] = useState(aFechaInput());
    const [texto, setTexto] = useState("");
    const [respuesta, setRespuesta] = useState("");
    const [visible, setVisible] = useState(false);

    const cargar = () => {
        setAutor(resena?.autor ?? "");
        setFoto(resena?.foto ?? "");
        setFotoError(false);
        setEstrellas(resena?.estrellas ?? 5);
        setFecha(aFechaInput(resena?.fecha));
        setTexto(resena?.texto ?? "");
        setRespuesta(resena?.respuesta ?? "");
        setVisible(resena?.visible ?? true);
    };

    const fotoLimpia = foto.trim();
    const fotoValida = fotoLimpia === "" || /^https:\/\/\S+$/i.test(fotoLimpia);

    const error = (() => {
        if (!autor.trim()) return "Escribe el nombre de quien dejó el comentario.";
        if (!fotoValida) return "La foto debe ser un enlace que empiece con https://";
        if (!fecha) return "Indica la fecha.";
        return null;
    })();

    // La fecha del input es un día; se guarda al mediodía para que no cambie de día por la zona horaria
    const fechaISO = () => new Date(`${fecha}T12:00:00`).toISOString();

    const guardar = () => {
        if (error) {
            toast.error(error);
            return;
        }
        startTransition(async () => {
            const datos = {
                autor: autor.trim(),
                texto: texto.trim(),
                estrellas,
                fecha: fechaISO(),
                respuesta: respuesta.trim(),
                visible,
            };

            const res = resena
                ? await actualizarResenaAction(resena._id, { ...datos, foto: fotoLimpia })
                : await importarResenasAction(
                      [{ ...datos, foto: fotoLimpia || undefined, respuesta: datos.respuesta || undefined }],
                      "manual"
                  );

            if (!res.success) {
                toast.error(res.message);
                return;
            }
            if (!resena && res.data && "creadas" in res.data && res.data.creadas === 0) {
                toast.error("Ya existe un comentario igual (mismo nombre y texto).");
                return;
            }
            toast.success(resena ? "Comentario actualizado." : "Comentario agregado.");
            setOpen(false);
            router.refresh();
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(o) => {
                if (o) cargar();
                setOpen(o);
            }}
        >
            <DialogTrigger asChild>
                {editando ? (
                    <button
                        type="button"
                        className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                        aria-label={`Editar comentario de ${resena?.autor}`}
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>
                ) : (
                    <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                        <Plus className="h-3.5 w-3.5" />
                        Agregar a mano
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-[560px] max-h-[90dvh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-base font-bold text-zinc-900">
                        {editando ? "Editar comentario" : "Agregar comentario"}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-zinc-500">
                        Así se verá en el carrusel de comentarios de la portada.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-1">
                    {/* Autor + foto */}
                    <div className="flex items-start gap-3">
                        {fotoLimpia && fotoValida && !fotoError ? (
                            // eslint-disable-next-line @next/next/no-img-element -- vista previa de una URL externa
                            <img
                                src={fotoLimpia}
                                alt=""
                                referrerPolicy="no-referrer"
                                onError={() => setFotoError(true)}
                                className="mt-5 h-12 w-12 shrink-0 rounded-full border border-zinc-200 object-cover"
                            />
                        ) : (
                            <span className="mt-5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-sm font-semibold text-zinc-600">
                                {iniciales(autor)}
                            </span>
                        )}
                        <div className="min-w-0 flex-1 space-y-3">
                            <div className="space-y-1">
                                <label htmlFor="resena-autor" className="text-[11px] font-medium text-zinc-600">
                                    Nombre
                                </label>
                                <Input
                                    id="resena-autor"
                                    value={autor}
                                    onChange={(e) => setAutor(e.target.value)}
                                    maxLength={120}
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <label htmlFor="resena-foto" className="text-[11px] font-medium text-zinc-600">
                                    URL de la foto (opcional)
                                </label>
                                <Input
                                    id="resena-foto"
                                    value={foto}
                                    onChange={(e) => {
                                        setFoto(e.target.value);
                                        setFotoError(false);
                                    }}
                                    placeholder="https://lh3.googleusercontent.com/…"
                                    className="h-8 text-xs"
                                    inputMode="url"
                                />
                                {!fotoValida ? (
                                    <p className="text-[11px] text-rose-600">Debe ser un enlace que empiece con https://</p>
                                ) : fotoError ? (
                                    <p className="text-[11px] text-amber-700">
                                        No se pudo cargar la imagen de ese enlace. Se mostrarán las iniciales.
                                    </p>
                                ) : (
                                    <p className="text-[11px] text-zinc-400">
                                        En Google Maps: clic derecho sobre la foto de perfil → &quot;Copiar dirección de la imagen&quot;.
                                        Vacío = se muestran las iniciales.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Estrellas + fecha */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1">
                            <span className="text-[11px] font-medium text-zinc-600">Estrellas</span>
                            <EstrellasEditables valor={estrellas} onChange={setEstrellas} tamano="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                            <label htmlFor="resena-fecha" className="text-[11px] font-medium text-zinc-600">
                                Fecha
                            </label>
                            <Input
                                id="resena-fecha"
                                type="date"
                                value={fecha}
                                max={aFechaInput()}
                                onChange={(e) => setFecha(e.target.value)}
                                className="h-8 text-xs"
                            />
                        </div>
                    </div>

                    {/* Texto */}
                    <div className="space-y-1">
                        <label htmlFor="resena-texto" className="text-[11px] font-medium text-zinc-600">
                            Comentario
                        </label>
                        <Textarea
                            id="resena-texto"
                            value={texto}
                            onChange={(e) => setTexto(e.target.value)}
                            maxLength={4000}
                            className="min-h-[96px] text-xs"
                            placeholder="Vacío si solo dejó la calificación"
                        />
                    </div>

                    {/* Respuesta */}
                    <div className="space-y-1">
                        <label htmlFor="resena-respuesta" className="text-[11px] font-medium text-zinc-600">
                            Respuesta del propietario (opcional)
                        </label>
                        <Textarea
                            id="resena-respuesta"
                            value={respuesta}
                            onChange={(e) => setRespuesta(e.target.value)}
                            maxLength={4000}
                            className="min-h-[56px] text-xs"
                        />
                    </div>

                    <label className="flex w-fit cursor-pointer items-center gap-2 text-xs text-zinc-700">
                        <Checkbox checked={visible} onCheckedChange={(v) => setVisible(v === true)} />
                        Mostrar en la portada
                    </label>
                </div>

                <DialogFooter className="gap-2 sm:gap-2">
                    <Button variant="outline" size="sm" onClick={() => setOpen(false)} disabled={isPending}>
                        Cancelar
                    </Button>
                    <Button size="sm" onClick={guardar} disabled={isPending || !!error} className="gap-1.5">
                        {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        {editando ? "Guardar cambios" : "Agregar comentario"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

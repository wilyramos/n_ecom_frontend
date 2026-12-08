"use client";

// File: frontend/src/modules/correos/components/EditorCorreo.tsx
//
// Editor de correos con vista previa en vivo. La vista previa la arma el backend con la
// misma plantilla que se usa al enviar: lo que se ve aquí es lo que llega a la bandeja.

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    Image as ImageIcon,
    Loader2,
    Monitor,
    Plus,
    Save,
    Search,
    Send,
    Smartphone,
    Trash2,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminCardWrapper } from "@/src/components/admin/layout/admin-card-wrapper";
import { MediaPicker } from "@/src/modules/media";
import { cn } from "@/lib/utils";
import EditorTextoSimple from "@/components/admin/sections/EditorTextoSimple";
import type { ContenidoCorreo, Correo, ProductoElegido } from "../types";
import { enviarPruebaCorreoAction, guardarCorreoAction, vistaPreviaCorreoAction } from "../actions/correos.actions";

const MAX_PRODUCTOS = 6;
const LABEL = "text-xs font-semibold text-zinc-700";
const INPUT = "h-8 text-xs";
const TITULO_CARD = "mb-3 border-b border-zinc-100 pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-700";

const VACIO: ContenidoCorreo = {
    nombre: "",
    asunto: "",
    preheader: "",
    etiqueta: "",
    titulo: "",
    imagenUrl: "",
    mensaje: "",
    productos: [],
    cupon: { codigo: "", texto: "" },
    boton: { texto: "", url: "" },
};

interface ResultadoBusqueda {
    _id: string;
    nombre: string;
    precio: number;
    imagenes?: string[];
}

function Campo({ id, label, ayuda, contador, children }: { id?: string; label: string; ayuda?: string; contador?: string; children: React.ReactNode }) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
                <Label htmlFor={id} className={LABEL}>
                    {label}
                </Label>
                {contador && <span className="text-[10px] tabular-nums text-zinc-400">{contador}</span>}
            </div>
            {children}
            {ayuda && <p className="text-[11px] text-zinc-400">{ayuda}</p>}
        </div>
    );
}

interface Props {
    correo?: Correo;
    productosIniciales?: ProductoElegido[];
}

export default function EditorCorreo({ correo, productosIniciales = [] }: Props) {
    const router = useRouter();
    const [id, setId] = useState<string | null>(correo?._id ?? null);
    const [c, setC] = useState<ContenidoCorreo>(() => ({
        ...VACIO,
        ...(correo ?? {}),
        cupon: { codigo: correo?.cupon?.codigo ?? "", texto: correo?.cupon?.texto ?? "" },
        boton: { texto: correo?.boton?.texto ?? "", url: correo?.boton?.url ?? "" },
    }));
    const [productos, setProductos] = useState<ProductoElegido[]>(productosIniciales);
    const [cambiosSinGuardar, setCambiosSinGuardar] = useState(false);

    const [guardando, startGuardar] = useTransition();
    const [enviando, startEnviar] = useTransition();

    // ── Vista previa ──
    const [html, setHtml] = useState<string>("");
    const [cargandoVista, setCargandoVista] = useState(false);
    const [errorVista, setErrorVista] = useState<string | null>(null);
    const [dispositivo, setDispositivo] = useState<"pc" | "movil">("pc");
    const [altoVista, setAltoVista] = useState(900);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const peticion = useRef(0);

    const actualizar = <K extends keyof ContenidoCorreo>(clave: K, valor: ContenidoCorreo[K]) => {
        setC((prev) => ({ ...prev, [clave]: valor }));
        setCambiosSinGuardar(true);
    };

    const contenidoActual = useCallback(
        (): ContenidoCorreo => ({ ...c, productos: productos.map((p) => p._id) }),
        [c, productos]
    );

    // Se regenera 600 ms después del último cambio; solo vale la última respuesta
    useEffect(() => {
        const n = ++peticion.current;
        setCargandoVista(true);
        const t = setTimeout(async () => {
            const res = await vistaPreviaCorreoAction(contenidoActual());
            if (n !== peticion.current) return;
            setCargandoVista(false);
            if (res.success && res.data) {
                setHtml(res.data.html);
                setErrorVista(null);
            } else {
                setErrorVista(res.message ?? "No se pudo generar la vista previa.");
            }
        }, 600);
        return () => clearTimeout(t);
    }, [contenidoActual]);

    // El iframe toma el alto del correo para no tener doble barra de desplazamiento
    const ajustarAlto = () => {
        const doc = iframeRef.current?.contentDocument;
        if (doc?.body) setAltoVista(Math.max(400, doc.body.scrollHeight + 20));
    };
    useEffect(() => {
        const t = setTimeout(ajustarAlto, 150);
        return () => clearTimeout(t);
    }, [html, dispositivo]);

    // Aviso al salir con cambios sin guardar
    useEffect(() => {
        if (!cambiosSinGuardar) return;
        const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", aviso);
        return () => window.removeEventListener("beforeunload", aviso);
    }, [cambiosSinGuardar]);

    // ── Productos ──
    const [buscadorAbierto, setBuscadorAbierto] = useState(false);
    const [busqueda, setBusqueda] = useState("");
    const [resultados, setResultados] = useState<ResultadoBusqueda[]>([]);
    const [buscando, setBuscando] = useState(false);

    useEffect(() => {
        if (busqueda.trim().length < 2) {
            setResultados([]);
            return;
        }
        const t = setTimeout(async () => {
            setBuscando(true);
            try {
                const res = await fetch(`/api/products/search?q=${encodeURIComponent(busqueda)}`);
                const data = await res.json();
                setResultados(Array.isArray(data) ? data : data.products || []);
            } catch {
                setResultados([]);
            } finally {
                setBuscando(false);
            }
        }, 350);
        return () => clearTimeout(t);
    }, [busqueda]);

    const alternarProducto = (p: ResultadoBusqueda) => {
        setProductos((prev) => {
            if (prev.some((x) => x._id === p._id)) return prev.filter((x) => x._id !== p._id);
            if (prev.length >= MAX_PRODUCTOS) {
                toast.error(`Máximo ${MAX_PRODUCTOS} productos por correo.`);
                return prev;
            }
            return [...prev, { _id: p._id, nombre: p.nombre, precio: p.precio, imagen: p.imagenes?.[0] }];
        });
        setCambiosSinGuardar(true);
    };

    const moverProducto = (i: number, delta: -1 | 1) => {
        setProductos((prev) => {
            const j = i + delta;
            if (j < 0 || j >= prev.length) return prev;
            const copia = [...prev];
            [copia[i], copia[j]] = [copia[j], copia[i]];
            return copia;
        });
        setCambiosSinGuardar(true);
    };

    // ── Acciones ──
    const faltante = !c.nombre.trim()
        ? "Ponle un nombre interno al correo."
        : !c.asunto.trim()
          ? "Escribe el asunto."
          : !c.titulo.trim()
            ? "Escribe el título."
            : null;

    const guardar = () => {
        if (faltante) {
            toast.error(faltante);
            return;
        }
        startGuardar(async () => {
            const res = await guardarCorreoAction(id, contenidoActual());
            if (!res.success || !res.data) {
                toast.error(res.message);
                return;
            }
            toast.success(res.message ?? "Guardado.");
            setCambiosSinGuardar(false);
            if (!id) {
                setId(res.data._id);
                router.replace(`/admin/correos/${res.data._id}`);
            }
        });
    };

    const enviarPrueba = () => {
        if (faltante) {
            toast.error(faltante);
            return;
        }
        startEnviar(async () => {
            const res = await enviarPruebaCorreoAction(id, contenidoActual());
            if (res.success) toast.success(res.message ?? "Prueba enviada.");
            else toast.error(res.message);
        });
    };

    return (
        <div className="pb-20">
            <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-12">
                {/* ── Formulario ── */}
                <div className="space-y-3 xl:col-span-6">
                    <AdminCardWrapper padding="default">
                        <h3 className={TITULO_CARD}>Bandeja de entrada</h3>
                        <div className="space-y-3">
                            <Campo id="c-nombre" label="Nombre interno" ayuda="Solo para ti, para encontrarlo en la lista.">
                                <Input id="c-nombre" value={c.nombre} onChange={(e) => actualizar("nombre", e.target.value)} maxLength={120} placeholder="Ej.: Lanzamiento iPhone 17 — diciembre" className={INPUT} />
                            </Campo>
                            <Campo id="c-asunto" label="Asunto" contador={`${c.asunto.length}/150`} ayuda="Lo primero que ve el cliente. Corto y claro funciona mejor (menos de 50 caracteres).">
                                <Input id="c-asunto" value={c.asunto} onChange={(e) => actualizar("asunto", e.target.value)} maxLength={150} placeholder="Ej.: Llegó el iPhone 17 🍏" className={INPUT} />
                            </Campo>
                            <Campo id="c-pre" label="Texto de vista previa (opcional)" contador={`${(c.preheader ?? "").length}/200`} ayuda="Aparece junto al asunto en la bandeja, antes de abrir el correo.">
                                <Input id="c-pre" value={c.preheader ?? ""} onChange={(e) => actualizar("preheader", e.target.value)} maxLength={200} placeholder="Ej.: Y con 10% de descuento esta semana" className={INPUT} />
                            </Campo>
                        </div>
                    </AdminCardWrapper>

                    <AdminCardWrapper padding="default">
                        <h3 className={TITULO_CARD}>Contenido</h3>
                        <div className="space-y-3">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <Campo id="c-etiqueta" label="Etiqueta (opcional)">
                                    <Input id="c-etiqueta" value={c.etiqueta ?? ""} onChange={(e) => actualizar("etiqueta", e.target.value)} maxLength={60} placeholder="Nuevo lanzamiento" className={INPUT} />
                                </Campo>
                                <div className="sm:col-span-2">
                                    <Campo id="c-titulo" label="Título">
                                        <Input id="c-titulo" value={c.titulo} onChange={(e) => actualizar("titulo", e.target.value)} maxLength={150} placeholder="El iPhone 17 ya está aquí" className={INPUT} />
                                    </Campo>
                                </div>
                            </div>

                            <Campo label="Imagen principal (opcional)" ayuda="Horizontal, 1200 × 600 px aprox.">
                                <div className="flex items-center gap-3">
                                    <MediaPicker
                                        kind="image"
                                        folder="general"
                                        max={1}
                                        value={c.imagenUrl ? [c.imagenUrl] : []}
                                        onChange={(urls) => actualizar("imagenUrl", urls[0] ?? "")}
                                        title="Imagen del correo"
                                        trigger={
                                            <button type="button" className="group relative flex h-20 w-36 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-zinc-300 bg-zinc-50 hover:border-zinc-500">
                                                {c.imagenUrl ? (
                                                    <Image src={c.imagenUrl} alt="" fill className="object-cover" unoptimized />
                                                ) : (
                                                    <span className="flex flex-col items-center gap-1 text-[11px] font-medium text-zinc-500">
                                                        <ImageIcon className="h-4 w-4" /> Elegir imagen
                                                    </span>
                                                )}
                                            </button>
                                        }
                                    />
                                    {c.imagenUrl && (
                                        <button type="button" onClick={() => actualizar("imagenUrl", "")} className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-rose-600">
                                            <X className="h-3 w-3" /> Quitar
                                        </button>
                                    )}
                                </div>
                            </Campo>

                            <Campo label="Mensaje (opcional)" ayuda="Selecciona texto y usa los botones para darle formato.">
                                <EditorTextoSimple valor={c.mensaje ?? ""} onChange={(v) => actualizar("mensaje", v)} />
                            </Campo>
                        </div>
                    </AdminCardWrapper>

                    <AdminCardWrapper padding="default">
                        <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-3">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                                Productos <span className="font-normal normal-case tracking-normal text-zinc-400">({productos.length}/{MAX_PRODUCTOS}, opcional)</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => {
                                    setBusqueda("");
                                    setBuscadorAbierto(true);
                                }}
                                disabled={productos.length >= MAX_PRODUCTOS}
                                className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-40"
                            >
                                <Plus className="h-3.5 w-3.5" /> Agregar
                            </button>
                        </div>
                        {productos.length === 0 ? (
                            <p className="text-xs text-zinc-400">Muestra productos del catálogo con su foto, precio y un enlace a la tienda.</p>
                        ) : (
                            <ul className="divide-y divide-zinc-100">
                                {productos.map((p, i) => (
                                    <li key={p._id} className="flex items-center gap-3 py-2">
                                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-zinc-200 bg-zinc-50">
                                            {p.imagen && <Image src={p.imagen} alt="" fill className="object-contain p-0.5" unoptimized />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-medium text-zinc-900">{p.nombre}</p>
                                            {p.precio !== undefined && <p className="text-[11px] text-zinc-500">S/ {p.precio.toFixed(2)}</p>}
                                        </div>
                                        <div className="flex items-center">
                                            <button type="button" title="Subir" disabled={i === 0} onClick={() => moverProducto(i, -1)} className="rounded p-1 text-zinc-400 hover:text-zinc-900 disabled:opacity-30">
                                                <ArrowUp className="h-3.5 w-3.5" />
                                            </button>
                                            <button type="button" title="Bajar" disabled={i === productos.length - 1} onClick={() => moverProducto(i, 1)} className="rounded p-1 text-zinc-400 hover:text-zinc-900 disabled:opacity-30">
                                                <ArrowDown className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                title="Quitar"
                                                onClick={() => {
                                                    setProductos((prev) => prev.filter((x) => x._id !== p._id));
                                                    setCambiosSinGuardar(true);
                                                }}
                                                className="rounded p-1 text-zinc-400 hover:text-rose-600"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </AdminCardWrapper>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <AdminCardWrapper padding="default">
                            <h3 className={TITULO_CARD}>Cupón (opcional)</h3>
                            <div className="space-y-3">
                                <Campo id="c-cupon" label="Código">
                                    <Input id="c-cupon" value={c.cupon?.codigo ?? ""} onChange={(e) => actualizar("cupon", { codigo: e.target.value.toUpperCase(), texto: c.cupon?.texto ?? "" })} maxLength={40} placeholder="IPHONE10" className={cn(INPUT, "font-mono uppercase")} />
                                </Campo>
                                <Campo id="c-cupon-texto" label="Descripción">
                                    <Input id="c-cupon-texto" value={c.cupon?.texto ?? ""} onChange={(e) => actualizar("cupon", { codigo: c.cupon?.codigo ?? "", texto: e.target.value })} maxLength={160} placeholder="10% de descuento hasta el domingo" className={INPUT} />
                                </Campo>
                                <p className="text-[11px] text-zinc-400">Debe existir en Cupones para que funcione en el checkout.</p>
                            </div>
                        </AdminCardWrapper>

                        <AdminCardWrapper padding="default">
                            <h3 className={TITULO_CARD}>Botón (opcional)</h3>
                            <div className="space-y-3">
                                <Campo id="c-boton" label="Texto">
                                    <Input id="c-boton" value={c.boton?.texto ?? ""} onChange={(e) => actualizar("boton", { texto: e.target.value, url: c.boton?.url ?? "" })} maxLength={40} placeholder="Ver todos los iPhone" className={INPUT} />
                                </Campo>
                                <Campo id="c-boton-url" label="Enlace" ayuda="Una página de la tienda (/catalogo/iphone) o un enlace https://">
                                    <Input id="c-boton-url" value={c.boton?.url ?? ""} onChange={(e) => actualizar("boton", { texto: c.boton?.texto ?? "", url: e.target.value })} maxLength={500} placeholder="/catalogo/iphone" className={INPUT} />
                                </Campo>
                            </div>
                        </AdminCardWrapper>
                    </div>
                </div>

                {/* ── Vista previa ── */}
                <div className="xl:sticky xl:top-4 xl:col-span-6">
                    <AdminCardWrapper padding="none">
                        <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-4 py-2.5">
                            <div className="flex min-w-0 items-center gap-2">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">Vista previa</h3>
                                {cargandoVista && <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" />}
                            </div>
                            <div className="flex rounded-lg border border-zinc-200 p-0.5">
                                {([
                                    { valor: "pc", icono: Monitor, texto: "Computadora" },
                                    { valor: "movil", icono: Smartphone, texto: "Celular" },
                                ] as const).map(({ valor, icono: Icono, texto }) => (
                                    <button
                                        key={valor}
                                        type="button"
                                        onClick={() => setDispositivo(valor)}
                                        className={cn(
                                            "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                                            dispositivo === valor ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"
                                        )}
                                    >
                                        <Icono className="h-3.5 w-3.5" /> {texto}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Cómo se ve en la bandeja */}
                        <div className="border-b border-zinc-100 bg-zinc-50 px-4 py-2.5">
                            <p className="truncate text-xs">
                                <span className="font-semibold text-zinc-900">neoshop</span>
                                <span className="text-zinc-400"> · </span>
                                <span className="font-medium text-zinc-900">{c.asunto || "Asunto del correo"}</span>
                            </p>
                            <p className="truncate text-[11px] text-zinc-500">{c.preheader || "Texto de vista previa…"}</p>
                        </div>

                        <div className="max-h-[calc(100vh-200px)] overflow-auto bg-[#f5f5f7]">
                            {errorVista && !html ? (
                                <p className="p-8 text-center text-xs text-rose-600">{errorVista}</p>
                            ) : !html ? (
                                <div className="flex h-64 items-center justify-center">
                                    <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
                                </div>
                            ) : (
                                <div className={cn("mx-auto transition-[width] duration-200", dispositivo === "movil" ? "w-[375px]" : "w-full min-w-[620px]")}>
                                    <iframe
                                        ref={iframeRef}
                                        title="Vista previa del correo"
                                        srcDoc={html}
                                        onLoad={ajustarAlto}
                                        sandbox="allow-same-origin allow-popups"
                                        className="block w-full border-0"
                                        style={{ height: altoVista }}
                                    />
                                </div>
                            )}
                        </div>
                        {errorVista && html && (
                            <p className="border-t border-zinc-100 px-4 py-2 text-[11px] text-rose-600">{errorVista}</p>
                        )}
                    </AdminCardWrapper>
                </div>
            </div>

            {/* ── Barra fija (igual que productos) ── */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-indigo-100 bg-gradient-to-r from-white via-indigo-50/20 to-white px-4 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] backdrop-blur-md">
                <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3">
                    <span className="hidden truncate text-xs font-medium text-slate-600 sm:block">
                        {cambiosSinGuardar ? "Cambios sin guardar" : id ? "Todo guardado" : "Correo nuevo"}
                    </span>
                    <div className="ml-auto flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                if (cambiosSinGuardar && !confirm("Tienes cambios sin guardar. ¿Salir de todos modos?")) return;
                                router.push("/admin/correos");
                            }}
                            disabled={guardando}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                        >
                            Volver
                        </button>
                        <button
                            type="button"
                            onClick={enviarPrueba}
                            disabled={enviando || guardando}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-all hover:bg-slate-50 disabled:opacity-50"
                        >
                            {enviando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                            Enviarme una prueba
                        </button>
                        <button
                            type="button"
                            onClick={guardar}
                            disabled={guardando}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50"
                        >
                            {guardando ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando...
                                </>
                            ) : (
                                <>
                                    <Save className="h-3.5 w-3.5" /> {id ? "Guardar Cambios" : "Guardar borrador"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Buscador de productos ── */}
            <Dialog open={buscadorAbierto} onOpenChange={setBuscadorAbierto}>
                <DialogContent className="max-w-xl overflow-hidden p-0">
                    <DialogHeader className="p-5 pb-0">
                        <DialogTitle className="text-sm font-semibold">Agregar productos</DialogTitle>
                        <div className="relative mt-3">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                            <Input autoFocus placeholder="Busca por nombre… ej.: iPhone 17" className="h-9 pl-9 text-sm" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
                        </div>
                        <p className="pt-2 text-[11px] text-zinc-400">
                            Haz clic para agregar o quitar. {productos.length}/{MAX_PRODUCTOS} elegidos.
                        </p>
                    </DialogHeader>
                    <div className="h-[50vh] space-y-0.5 overflow-y-auto p-5 pt-3">
                        {buscando ? (
                            <div className="flex h-full items-center justify-center">
                                <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
                            </div>
                        ) : resultados.length > 0 ? (
                            resultados.map((p) => {
                                const elegido = productos.some((x) => x._id === p._id);
                                return (
                                    <button
                                        type="button"
                                        key={p._id}
                                        onClick={() => alternarProducto(p)}
                                        className={cn("flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors", elegido ? "bg-emerald-50" : "hover:bg-zinc-50")}
                                    >
                                        <div className="relative h-10 w-10 shrink-0 rounded border border-zinc-200 bg-white">
                                            {p.imagenes?.[0] && <Image src={p.imagenes[0]} alt="" fill className="object-contain p-1" unoptimized />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-medium text-zinc-900">{p.nombre}</p>
                                            <p className="text-[11px] text-zinc-500">S/ {Number(p.precio ?? 0).toFixed(2)}</p>
                                        </div>
                                        {elegido && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                                {busqueda.length >= 2 ? "No se encontraron productos" : "Escribe al menos 2 letras para buscar"}
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end border-t border-zinc-100 p-3">
                        <button type="button" onClick={() => setBuscadorAbierto(false)} className="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white">
                            Listo
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

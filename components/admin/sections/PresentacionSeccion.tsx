"use client";

// File: frontend/components/admin/sections/PresentacionSeccion.tsx
//
// Ajustes de cómo se ve una sección en la portada. Cada opción tiene un valor
// "Predeterminado" que conserva el aspecto de siempre.

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { SectionSettings, SectionType } from "@/src/schemas/section.schema";

export type AjustesPresentacion = Partial<
    Pick<
        SectionSettings,
        | "subtitulo"
        | "verTodoTexto"
        | "verTodoUrl"
        | "columnasMovil"
        | "modoMovil"
        | "proporcion"
        | "ajusteImagen"
        | "textoPosicion"
        | "espaciado"
        | "fondo"
        | "ancho"
        | "alineacion"
    >
>;

interface Props {
    tipo: SectionType;
    ajustes: AjustesPresentacion;
    onChange: (cambios: AjustesPresentacion) => void;
    disabled?: boolean;
}

type Opcion = { valor: string; etiqueta: string; ayuda?: string };

/** Botones tipo "segmentado": más rápido que un desplegable */
function Selector({
    etiqueta,
    ayuda,
    opciones,
    valor,
    onChange,
    disabled,
}: {
    etiqueta: string;
    ayuda?: string;
    opciones: Opcion[];
    valor: string;
    onChange: (v: string) => void;
    disabled?: boolean;
}) {
    return (
        <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">{etiqueta}</p>
            <div className="flex flex-wrap gap-1">
                {opciones.map((o) => (
                    <button
                        key={o.valor || "defecto"}
                        type="button"
                        disabled={disabled}
                        title={o.ayuda}
                        onClick={() => onChange(o.valor)}
                        className={cn(
                            "rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
                            valor === o.valor
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-background text-foreground hover:bg-muted/40"
                        )}
                    >
                        {o.etiqueta}
                    </button>
                ))}
            </div>
            {ayuda && <p className="text-xs text-muted-foreground">{ayuda}</p>}
        </div>
    );
}

const texto = (v: unknown) => (v === undefined || v === null ? "" : String(v));

export default function PresentacionSeccion({ tipo, ajustes, onChange, disabled }: Props) {
    if (tipo === "image_gallery") return null;

    const conBloques = tipo !== "rich_text";
    const conImagenes = tipo === "featured_collections" || tipo === "product_grid";

    return (
        <Card className="rounded-xl border-border shadow-none">
            <CardHeader className="py-4 border-b border-border mb-4">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Presentación
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                    Cómo se ve en la portada. &quot;Predeterminado&quot; mantiene el diseño de siempre.
                </p>
            </CardHeader>
            <CardContent className="space-y-5">
                {/* Encabezado */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5 sm:col-span-3">
                        <label htmlFor="sec-subtitulo" className="text-sm font-medium">
                            Subtítulo <span className="text-xs font-normal text-muted-foreground">(opcional)</span>
                        </label>
                        <Input
                            id="sec-subtitulo"
                            value={texto(ajustes.subtitulo)}
                            onChange={(e) => onChange({ subtitulo: e.target.value })}
                            maxLength={200}
                            disabled={disabled}
                            placeholder="Ej.: Los más vendidos de la semana"
                            className="h-9 text-sm"
                        />
                    </div>
                    {conBloques && (
                        <>
                            <div className="space-y-1.5">
                                <label htmlFor="sec-vertodo-texto" className="text-sm font-medium">
                                    Texto del enlace
                                </label>
                                <Input
                                    id="sec-vertodo-texto"
                                    value={texto(ajustes.verTodoTexto)}
                                    onChange={(e) => onChange({ verTodoTexto: e.target.value })}
                                    maxLength={40}
                                    disabled={disabled}
                                    placeholder="Ver todo"
                                    className="h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5 sm:col-span-2">
                                <label htmlFor="sec-vertodo-url" className="text-sm font-medium">
                                    Enlace &quot;Ver todo&quot; <span className="text-xs font-normal text-muted-foreground">(vacío = sin enlace)</span>
                                </label>
                                <Input
                                    id="sec-vertodo-url"
                                    value={texto(ajustes.verTodoUrl)}
                                    onChange={(e) => onChange({ verTodoUrl: e.target.value })}
                                    maxLength={500}
                                    disabled={disabled}
                                    placeholder="/catalogo/iphone"
                                    className="h-9 text-sm"
                                />
                            </div>
                        </>
                    )}
                </div>

                {/* Imágenes */}
                {conImagenes && (
                    <div className="grid grid-cols-1 gap-4 border-t border-border pt-4">
                        <Selector
                            etiqueta="Proporción de las imágenes"
                            ayuda={
                                tipo === "product_grid"
                                    ? "Aplica a los banners de imagen de esta cuadrícula."
                                    : "Todas las imágenes de la sección usan la misma forma."
                            }
                            valor={texto(ajustes.proporcion)}
                            onChange={(v) => onChange({ proporcion: v as AjustesPresentacion["proporcion"] })}
                            disabled={disabled}
                            opciones={[
                                { valor: "", etiqueta: "Predeterminado" },
                                { valor: "27/9", etiqueta: "Panorámica 27:9", ayuda: "2700 × 900 px" },
                                { valor: "21/9", etiqueta: "21:9", ayuda: "2100 × 900 px" },
                                { valor: "16/9", etiqueta: "16:9", ayuda: "1600 × 900 px" },
                                { valor: "4/3", etiqueta: "4:3", ayuda: "1200 × 900 px" },
                                { valor: "1/1", etiqueta: "Cuadrada", ayuda: "1200 × 1200 px" },
                                { valor: "3/4", etiqueta: "Vertical 3:4", ayuda: "900 × 1200 px" },
                            ]}
                        />
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Selector
                                etiqueta="Ajuste de la imagen"
                                valor={texto(ajustes.ajusteImagen)}
                                onChange={(v) => onChange({ ajusteImagen: v as AjustesPresentacion["ajusteImagen"] })}
                                disabled={disabled}
                                opciones={[
                                    { valor: "", etiqueta: "Predeterminado" },
                                    { valor: "cubrir", etiqueta: "Rellenar", ayuda: "Llena el espacio; puede recortar los bordes" },
                                    { valor: "contener", etiqueta: "Completa", ayuda: "Muestra la imagen entera; puede dejar márgenes" },
                                ]}
                            />
                            <Selector
                                etiqueta="Texto sobre la imagen"
                                valor={texto(ajustes.textoPosicion)}
                                onChange={(v) => onChange({ textoPosicion: v as AjustesPresentacion["textoPosicion"] })}
                                disabled={disabled}
                                opciones={[
                                    { valor: "", etiqueta: "Abajo" },
                                    { valor: "centro", etiqueta: "Centro" },
                                    { valor: "oculto", etiqueta: "Sin texto" },
                                ]}
                            />
                        </div>
                    </div>
                )}

                {/* Celular */}
                {conBloques && (
                    <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                        <Selector
                            etiqueta="En celular"
                            valor={texto(ajustes.modoMovil)}
                            onChange={(v) => onChange({ modoMovil: v as AjustesPresentacion["modoMovil"] })}
                            disabled={disabled}
                            opciones={[
                                { valor: "", etiqueta: "Cuadrícula" },
                                { valor: "carrusel", etiqueta: "Carrusel deslizable" },
                            ]}
                        />
                        <Selector
                            etiqueta="Columnas en celular"
                            valor={texto(ajustes.columnasMovil)}
                            onChange={(v) =>
                                onChange({ columnasMovil: (v === "" ? "" : Number(v)) as AjustesPresentacion["columnasMovil"] })
                            }
                            disabled={disabled}
                            opciones={[
                                { valor: "", etiqueta: "Predeterminado" },
                                { valor: "1", etiqueta: "1" },
                                { valor: "2", etiqueta: "2" },
                            ]}
                        />
                    </div>
                )}

                {/* Estilo */}
                <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                    <Selector
                        etiqueta="Fondo"
                        valor={texto(ajustes.fondo)}
                        onChange={(v) => onChange({ fondo: v as AjustesPresentacion["fondo"] })}
                        disabled={disabled}
                        opciones={[
                            { valor: "", etiqueta: "Sin fondo" },
                            { valor: "gris", etiqueta: "Gris claro" },
                            { valor: "oscuro", etiqueta: "Negro" },
                        ]}
                    />
                    <Selector
                        etiqueta="Espacio arriba y abajo"
                        valor={texto(ajustes.espaciado)}
                        onChange={(v) => onChange({ espaciado: v as AjustesPresentacion["espaciado"] })}
                        disabled={disabled}
                        opciones={[
                            { valor: "compacto", etiqueta: "Poco" },
                            { valor: "", etiqueta: "Normal" },
                            { valor: "amplio", etiqueta: "Mucho" },
                        ]}
                    />
                    {conBloques ? (
                        <Selector
                            etiqueta="Ancho"
                            valor={texto(ajustes.ancho)}
                            onChange={(v) => onChange({ ancho: v as AjustesPresentacion["ancho"] })}
                            disabled={disabled}
                            opciones={[
                                { valor: "", etiqueta: "Normal" },
                                { valor: "completo", etiqueta: "De borde a borde" },
                            ]}
                        />
                    ) : (
                        <Selector
                            etiqueta="Alineación del texto"
                            valor={texto(ajustes.alineacion)}
                            onChange={(v) => onChange({ alineacion: v as AjustesPresentacion["alineacion"] })}
                            disabled={disabled}
                            opciones={[
                                { valor: "", etiqueta: "Izquierda" },
                                { valor: "centro", etiqueta: "Centrado" },
                            ]}
                        />
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

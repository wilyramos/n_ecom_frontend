"use client";

// File: frontend/components/admin/sections/EditorTextoSimple.tsx
//
// Editor de texto mínimo para las secciones de texto: botones que agregan las etiquetas
// HTML (negrita, título, lista, enlace) alrededor del texto seleccionado, para no tener
// que escribir HTML a mano. El resultado sigue siendo HTML, compatible con lo ya guardado.

import { useRef } from "react";
import { Bold, Heading2, Italic, Link2, List, Pilcrow } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface Props {
    valor: string;
    onChange: (v: string) => void;
    disabled?: boolean;
}

export default function EditorTextoSimple({ valor, onChange, disabled }: Props) {
    const ref = useRef<HTMLTextAreaElement>(null);

    /** Envuelve la selección (o un texto de ejemplo) con las etiquetas */
    const envolver = (antes: string, despues: string, ejemplo: string) => {
        const ta = ref.current;
        if (!ta) return;
        const { selectionStart: ini, selectionEnd: fin } = ta;
        const seleccion = valor.slice(ini, fin) || ejemplo;
        const nuevo = valor.slice(0, ini) + antes + seleccion + despues + valor.slice(fin);
        onChange(nuevo);
        requestAnimationFrame(() => {
            ta.focus();
            ta.setSelectionRange(ini + antes.length, ini + antes.length + seleccion.length);
        });
    };

    const lista = () => {
        const ta = ref.current;
        if (!ta) return;
        const { selectionStart: ini, selectionEnd: fin } = ta;
        const lineas = (valor.slice(ini, fin) || "Elemento 1\nElemento 2")
            .split("\n")
            .filter((l) => l.trim())
            .map((l) => `  <li>${l.trim()}</li>`)
            .join("\n");
        onChange(valor.slice(0, ini) + `<ul>\n${lineas}\n</ul>` + valor.slice(fin));
    };

    const enlace = () => {
        const url = window.prompt("Dirección del enlace (ej.: /catalogo/iphone o https://…)");
        if (!url) return;
        envolver(`<a href="${url.replace(/"/g, "&quot;")}">`, "</a>", "texto del enlace");
    };

    const botones = [
        { icono: Heading2, titulo: "Título", accion: () => envolver("<h2>", "</h2>", "Título") },
        { icono: Pilcrow, titulo: "Párrafo", accion: () => envolver("<p>", "</p>", "Texto del párrafo") },
        { icono: Bold, titulo: "Negrita", accion: () => envolver("<strong>", "</strong>", "texto") },
        { icono: Italic, titulo: "Cursiva", accion: () => envolver("<em>", "</em>", "texto") },
        { icono: List, titulo: "Lista", accion: lista },
        { icono: Link2, titulo: "Enlace", accion: enlace },
    ];

    return (
        <div className="overflow-hidden rounded-md border border-border">
            <div className="flex flex-wrap gap-0.5 border-b border-border bg-muted/30 p-1">
                {botones.map(({ icono: Icono, titulo, accion }) => (
                    <button
                        key={titulo}
                        type="button"
                        title={titulo}
                        aria-label={titulo}
                        disabled={disabled}
                        onClick={accion}
                        className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                    >
                        <Icono className="h-4 w-4" />
                    </button>
                ))}
            </div>
            <Textarea
                ref={ref}
                value={valor}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                rows={8}
                placeholder="Escribe aquí. Selecciona una parte y usa los botones de arriba para darle formato."
                className={cn("rounded-none border-0 font-mono text-sm focus-visible:ring-0")}
            />
        </div>
    );
}

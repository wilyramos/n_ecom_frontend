// File: frontend/src/modules/resenas/lib/parsear-google.ts
//
// Convierte el texto copiado de las reseñas de Google Maps (Ctrl+A / Ctrl+C en el
// panel de reseñas) en comentarios. Google no copia las estrellas (son íconos) ni las
// fotos, así que se asumen 5 estrellas salvo que el texto traiga "4/5", "4 estrellas", etc.
//
// Formato típico al copiar (puede variar):
//   Nombre Apellido
//   Local Guide · 25 reseñas · 10 fotos      ← opcional
//   hace 2 semanas                            ← puede ir seguido de "Nuevo"
//   Texto del comentario…
//   Me gusta / Compartir                      ← ruido
//   Respuesta del propietario                 ← opcional
//   hace 1 semana
//   Texto de la respuesta

export interface ResenaParseada {
    autor: string;
    texto: string;
    estrellas: number;
    /** ISO: fecha aproximada calculada desde "hace X" */
    fecha: string;
    /** Texto original de la fecha ("hace 2 semanas") */
    fechaTexto: string;
    respuesta?: string;
}

const NUMEROS: Record<string, number> = {
    un: 1, una: 1, uno: 1, a: 1, an: 1, one: 1,
    dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5,
    seis: 6, six: 6, siete: 7, seven: 7, ocho: 8, eight: 8, nueve: 9, nine: 9,
    diez: 10, ten: 10, once: 11, eleven: 11,
};

const UNIDADES: Array<[RegExp, number]> = [
    [/^(minutos?|minutes?)$/, 60 * 1000],
    [/^(horas?|hours?)$/, 60 * 60 * 1000],
    [/^(d[ií]as?|days?)$/, 24 * 60 * 60 * 1000],
    [/^(semanas?|weeks?)$/, 7 * 24 * 60 * 60 * 1000],
    [/^(mes|meses|months?)$/, 30 * 24 * 60 * 60 * 1000],
    [/^(años?|anos?|years?)$/, 365 * 24 * 60 * 60 * 1000],
];

// "hace 2 semanas", "Hace un mes", "hace 3 días · Nuevo", "2 weeks ago", "a month ago"
const RE_FECHA_ES = /^hace\s+(\d+|[a-záéíóú]+)\s+([a-záéíóúñ]+)\b/i;
const RE_FECHA_EN = /^(\d+|a|an|one)\s+([a-z]+)\s+ago\b/i;
// "Editado hace 2 semanas"
const RE_EDITADO = /^(editado|edited)\s+/i;

/** Si la línea es una fecha relativa de Google, devuelve la fecha aproximada */
export function fechaRelativa(linea: string, ahora = new Date()): Date | null {
    const limpia = linea.trim().replace(RE_EDITADO, '');
    const m = limpia.match(RE_FECHA_ES) ?? limpia.match(RE_FECHA_EN);
    if (!m) return null;
    const cantidadTxt = m[1].toLowerCase();
    const cantidad = /^\d+$/.test(cantidadTxt) ? Number(cantidadTxt) : NUMEROS[cantidadTxt];
    if (!cantidad) return null;
    const unidad = UNIDADES.find(([re]) => re.test(m[2].toLowerCase()));
    if (!unidad) return null;
    // Una línea de fecha es corta; evita tomar como fecha un comentario que empieza con "hace 2 años compré…"
    if (limpia.length > 40) return null;
    return new Date(ahora.getTime() - cantidad * unidad[1]);
}

/** Líneas que no son parte del comentario */
const RUIDO = [
    /^me gusta$/i, /^compartir$/i, /^like$/i, /^share$/i, /^\d+$/,
    /^m[aá]s$/i, /^more$/i, /^ver m[aá]s$/i, /^nuevo$/i, /^new$/i,
    /^traducido por google/i, /^translated by google/i, /^ver (el )?original/i, /^see original/i,
    /^(útil|util|helpful)\b/i, /^reportar/i, /^denunciar/i,
    /^(acciones|actions) (para|for) /i, /^foto de /i,
];

/** Línea de datos del autor: "Local Guide · 25 reseñas · 10 fotos", "3 reseñas" */
const RE_META_AUTOR = /(local guide|guía local|\d+\s+(reseñas?|reviews?|fotos?|photos?)|^\s*(una|1) reseña)/i;
const RE_RESPUESTA = /^(respuesta del propietario|response from the owner)/i;
const RE_ESTRELLAS = /(?:^|\s)([1-5])(?:[.,]0)?\s*(?:\/\s*5|de\s+5|estrellas?|stars?)(?:\s|$)/i;

const esRuido = (l: string) => RUIDO.some((re) => re.test(l));

export function parsearResenasGoogle(texto: string, ahora = new Date()): ResenaParseada[] {
    const lineas = texto
        .replace(/\r/g, '')
        .split('\n')
        .map((l) => l.replace(/ /g, ' ').trim())
        .filter((l) => l.length > 0);

    // 1. Ubicar las fechas que abren un comentario (no las de una respuesta del propietario)
    const inicios: Array<{ indiceAutor: number; indiceFecha: number; fecha: Date; fechaTexto: string; estrellas?: number }> = [];
    for (let i = 0; i < lineas.length; i++) {
        const fecha = fechaRelativa(lineas[i], ahora);
        if (!fecha) continue;
        if (i > 0 && RE_RESPUESTA.test(lineas[i - 1])) continue;

        // Hacia atrás: saltar datos del autor y estrellas; la siguiente línea es el nombre
        let j = i - 1;
        let estrellas: number | undefined;
        while (j >= 0 && (RE_META_AUTOR.test(lineas[j]) || RE_ESTRELLAS.test(lineas[j]) || esRuido(lineas[j]))) {
            const m = lineas[j].match(RE_ESTRELLAS);
            if (m && estrellas === undefined) estrellas = Number(m[1]);
            j--;
        }
        if (j < 0) continue;
        // El nombre no puede ser parte del comentario anterior ya tomado
        const anterior = inicios[inicios.length - 1];
        if (anterior && j <= anterior.indiceFecha) continue;
        inicios.push({ indiceAutor: j, indiceFecha: i, fecha, fechaTexto: lineas[i], estrellas });
    }

    // 2. El cuerpo va de la fecha hasta el autor del siguiente comentario
    return inicios.map((ini, k) => {
        const fin = k + 1 < inicios.length ? inicios[k + 1].indiceAutor : lineas.length;
        const cuerpo = lineas.slice(ini.indiceFecha + 1, fin);

        let estrellas = ini.estrellas;
        const texto: string[] = [];
        const respuesta: string[] = [];
        let enRespuesta = false;

        for (const linea of cuerpo) {
            if (RE_RESPUESTA.test(linea)) {
                enRespuesta = true;
                continue;
            }
            if (esRuido(linea)) continue;
            if (enRespuesta) {
                if (fechaRelativa(linea, ahora)) continue; // fecha de la respuesta
                respuesta.push(linea);
                continue;
            }
            const m = linea.match(RE_ESTRELLAS);
            if (m && linea.length < 20) {
                if (estrellas === undefined) estrellas = Number(m[1]);
                continue;
            }
            texto.push(linea);
        }

        return {
            autor: lineas[ini.indiceAutor].slice(0, 120),
            texto: texto.join('\n').replace(/…$/, '').trim(),
            estrellas: estrellas ?? 5,
            fecha: ini.fecha.toISOString(),
            fechaTexto: ini.fechaTexto,
            respuesta: respuesta.length ? respuesta.join('\n') : undefined,
        };
    });
}

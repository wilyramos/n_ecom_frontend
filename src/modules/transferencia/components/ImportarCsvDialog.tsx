// File: frontend/src/modules/transferencia/components/ImportarCsvDialog.tsx

'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle2, FileUp, Loader2, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminFormGroup, AdminInput } from '@/src/components/admin/layout/admin-form-group';
import { cn } from '@/lib/utils';
import { importarCsvAction } from '../actions/importar.actions';
import type { EstadoFila, RecursoImportacion, ResultadoImportacion } from '../types/transferencia.types';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recurso: RecursoImportacion;
  titulo: string;
  /** Explicación de las columnas que se leen */
  ayuda: React.ReactNode;
  /** Pide un motivo (se guarda en el kardex) */
  conMotivo?: boolean;
  /** Descarga el CSV actual para usarlo como plantilla */
  onDescargarPlantilla?: () => void;
}

const ESTADOS: Record<EstadoFila, { label: string; className: string }> = {
  cambia: { label: 'Cambia', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  sin_cambios: { label: 'Sin cambios', className: 'bg-zinc-50 text-zinc-500 border-zinc-200' },
  error: { label: 'Error', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  aplicado: { label: 'Aplicado', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  fallo: { label: 'Falló', className: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const valor = (v: string | number | boolean | null) =>
  v === null ? '—' : typeof v === 'boolean' ? (v ? 'Sí' : 'No') : typeof v === 'number' ? v.toLocaleString('es-PE') : v;

/** Lee el archivo como UTF-8; si no lo es (Excel "CSV delimitado por comas"), como Windows-1252 */
async function leerTexto(archivo: File): Promise<string> {
  const buffer = await archivo.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

export default function ImportarCsvDialog({
  open,
  onOpenChange,
  recurso,
  titulo,
  ayuda,
  conMotivo = false,
  onDescargarPlantilla,
}: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<{ nombre: string; csv: string } | null>(null);
  const [motivo, setMotivo] = useState('');
  const [resultado, setResultado] = useState<ResultadoImportacion | null>(null);
  const [soloProblemas, setSoloProblemas] = useState(false);
  const [pending, startTransition] = useTransition();

  const reiniciar = () => {
    setArchivo(null);
    setResultado(null);
    setMotivo('');
    setSoloProblemas(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const cerrar = (abierto: boolean) => {
    if (pending) return;
    if (!abierto) reiniciar();
    onOpenChange(abierto);
  };

  const procesar = (modo: 'previsualizar' | 'aplicar', csv = archivo?.csv) => {
    if (!csv) return;
    if (conMotivo && motivo.trim().length < 3) return toast.error('Indica el motivo (se guarda en el kardex).');
    startTransition(async () => {
      const res = await importarCsvAction(recurso, { csv, modo, motivo: conMotivo ? motivo.trim() : undefined });
      if (!res.success || !res.data) {
        toast.error(res.message ?? 'No se pudo procesar el archivo');
        return;
      }
      setResultado(res.data);
      if (modo === 'aplicar') {
        router.refresh();
        if (res.data.fallos) toast.warning(`Se aplicaron ${res.data.aplicados} cambio(s); fallaron ${res.data.fallos}.`);
        else toast.success(`Se aplicaron ${res.data.aplicados} cambio(s).`);
      }
    });
  };

  const elegirArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2_000_000) {
      toast.error('El archivo supera 2 MB.');
      e.target.value = '';
      return;
    }
    const csv = await leerTexto(f);
    setArchivo({ nombre: f.name, csv });
    setResultado(null);
  };

  const filas = resultado?.filas.filter((f) => !soloProblemas || ['error', 'fallo'].includes(f.estado)) ?? [];
  const aplicado = resultado?.modo === 'aplicar';
  const porAplicar = resultado && !aplicado ? resultado.conCambios : 0;

  return (
    <Dialog open={open} onOpenChange={cerrar}>
      <DialogContent className="sm:max-w-[760px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>Primero se muestra una vista previa. Nada se guarda hasta que confirmes.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-zinc-50/60 p-3 text-xs text-zinc-700 space-y-1.5">
            {ayuda}
            {onDescargarPlantilla && (
              <button type="button" onClick={onDescargarPlantilla} className="font-medium text-zinc-900 underline cursor-pointer">
                Descargar el CSV actual para usarlo como plantilla
              </button>
            )}
          </div>

          {!aplicado && (
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] items-end">
              <AdminFormGroup label="Archivo CSV">
                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={elegirArchivo}
                  disabled={pending}
                  className="block w-full text-xs text-zinc-700 file:mr-3 file:rounded-md file:border file:border-zinc-200 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-zinc-800 hover:file:bg-zinc-50"
                />
              </AdminFormGroup>
              <AdminButton
                variant="outline"
                size="sm"
                icon={FileUp}
                onClick={() => procesar('previsualizar')}
                disabled={!archivo || pending}
              >
                Vista previa
              </AdminButton>
            </div>
          )}

          {conMotivo && !aplicado && (
            <AdminFormGroup label="Motivo (se guarda en el kardex)">
              <AdminInput
                value={motivo}
                maxLength={200}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Ej: Inventario físico de fin de mes"
                disabled={pending}
              />
            </AdminFormGroup>
          )}

          {pending && (
            <p className="flex items-center gap-2 text-xs text-zinc-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Procesando {archivo?.nombre}...
            </p>
          )}

          {resultado && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-md border border-zinc-200 px-2 py-1">{resultado.totalFilas} filas</span>
                {aplicado ? (
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-700">
                    {resultado.aplicados} aplicados
                  </span>
                ) : (
                  <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-blue-700">
                    {resultado.conCambios} con cambios
                  </span>
                )}
                <span className="rounded-md border border-zinc-200 px-2 py-1 text-zinc-500">{resultado.sinCambios} sin cambios</span>
                {resultado.errores > 0 && (
                  <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-rose-700">
                    {resultado.errores} con error (no se aplican)
                  </span>
                )}
                {resultado.fallos > 0 && (
                  <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-rose-700">{resultado.fallos} fallaron</span>
                )}
                {(resultado.errores > 0 || resultado.fallos > 0) && (
                  <label className="ml-auto flex items-center gap-1.5 text-zinc-600 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-3 w-3 accent-zinc-900"
                      checked={soloProblemas}
                      onChange={(e) => setSoloProblemas(e.target.checked)}
                    />
                    Ver solo problemas
                  </label>
                )}
              </div>

              <div className="max-h-[340px] overflow-y-auto rounded-lg border border-zinc-200">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-zinc-50 text-[10.5px] uppercase tracking-wide text-zinc-500">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Fila</th>
                      <th className="px-3 py-2 font-semibold">Producto</th>
                      <th className="px-3 py-2 font-semibold">Cambios / detalle</th>
                      <th className="px-3 py-2 font-semibold">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filas
                      .filter((f) => soloProblemas || f.estado !== 'sin_cambios' || resultado.totalFilas <= 200)
                      .map((f) => (
                        <tr key={f.fila}>
                          <td className="px-3 py-2 text-zinc-400">{f.fila}</td>
                          <td className="px-3 py-2 text-zinc-900">{f.descripcion}</td>
                          <td className="px-3 py-2 text-zinc-700">
                            {f.cambios.map((c) => (
                              <div key={c.campo}>
                                {c.campo}: <span className="text-zinc-400 line-through">{valor(c.antes)}</span> → <strong>{valor(c.despues)}</strong>
                              </div>
                            ))}
                            {f.mensaje && <div className="text-rose-600">{f.mensaje}</div>}
                          </td>
                          <td className="px-3 py-2">
                            <span className={cn('inline-flex rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold', ESTADOS[f.estado].className)}>
                              {ESTADOS[f.estado].label}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              {resultado.totalFilas > 200 && !soloProblemas && (
                <p className="text-[11px] text-zinc-500">Archivo grande: se ocultan las filas sin cambios.</p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          {aplicado ? (
            <>
              <AdminButton variant="outline" onClick={reiniciar}>
                Importar otro archivo
              </AdminButton>
              <AdminButton icon={CheckCircle2} onClick={() => cerrar(false)}>
                Listo
              </AdminButton>
            </>
          ) : (
            <>
              <AdminButton variant="outline" onClick={() => cerrar(false)} disabled={pending}>
                Cancelar
              </AdminButton>
              <AdminButton icon={Upload} onClick={() => procesar('aplicar')} disabled={pending || !porAplicar}>
                {porAplicar ? `Aplicar ${porAplicar} cambio(s)` : 'Aplicar'}
              </AdminButton>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

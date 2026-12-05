// File: frontend/src/modules/inventario/components/AjusteStockDialog.tsx

'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowRight, ClipboardCheck, Loader2, Minus, Plus } from 'lucide-react';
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
import { ajustarStockAction } from '../actions/inventario.actions';
import type { IFilaStock, TipoAjuste } from '../types/inventario.types';

const TIPOS: { value: TipoAjuste; label: string; icon: React.ElementType; ayuda: string }[] = [
  { value: 'entrada', label: 'Entrada', icon: Plus, ayuda: 'Suma unidades al stock actual' },
  { value: 'salida', label: 'Salida', icon: Minus, ayuda: 'Resta unidades del stock actual' },
  { value: 'conteo', label: 'Conteo físico', icon: ClipboardCheck, ayuda: 'Fija el stock al número contado' },
];

const MOTIVOS: Record<TipoAjuste, string[]> = {
  entrada: ['Ingreso de mercadería', 'Devolución de cliente', 'Corrección de error'],
  salida: ['Producto dañado', 'Pérdida o robo', 'Uso interno / muestra', 'Corrección de error'],
  conteo: ['Conteo físico de inventario', 'Corrección de error'],
};

export default function AjusteStockDialog({
  fila,
  onClose,
}: {
  fila: IFilaStock | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [tipo, setTipo] = useState<TipoAjuste>('entrada');
  const [cantidadTexto, setCantidadTexto] = useState('');
  const [motivo, setMotivo] = useState('');
  const [pending, startTransition] = useTransition();

  const cantidad = cantidadTexto === '' ? NaN : Number(cantidadTexto);
  const valida = Number.isInteger(cantidad) && (tipo === 'conteo' ? cantidad >= 0 : cantidad > 0);
  const actual = fila?.stock ?? 0;
  const resultante = !valida ? null : tipo === 'entrada' ? actual + cantidad : tipo === 'salida' ? actual - cantidad : cantidad;
  const insuficiente = resultante !== null && resultante < 0;

  const cerrar = () => {
    if (pending) return;
    setTipo('entrada');
    setCantidadTexto('');
    setMotivo('');
    onClose();
  };

  const guardar = () => {
    if (!fila) return;
    if (!valida) return toast.error('Ingresa una cantidad válida');
    if (insuficiente) return toast.error(`Solo hay ${actual} unidad(es) disponibles`);
    if (motivo.trim().length < 3) return toast.error('Indica el motivo del ajuste');

    startTransition(async () => {
      const res = await ajustarStockAction({
        productoId: fila.productoId,
        varianteId: fila.varianteId ?? undefined,
        tipo,
        cantidad,
        motivo,
      });
      if (res.success) {
        toast.success(res.message ?? 'Stock actualizado');
        router.refresh();
        setTipo('entrada');
        setCantidadTexto('');
        setMotivo('');
        onClose();
      } else {
        toast.error(res.message ?? 'No se pudo ajustar el stock');
      }
    });
  };

  return (
    <Dialog open={Boolean(fila)} onOpenChange={(open) => !open && cerrar()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Ajustar stock</DialogTitle>
          <DialogDescription>
            {fila?.nombre}
            {fila?.varianteNombre ? ` · ${fila.varianteNombre}` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {TIPOS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setTipo(t.value);
                  setMotivo('');
                }}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-[11px] font-medium transition-colors cursor-pointer',
                  tipo === t.value
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                )}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-zinc-500 -mt-2">{TIPOS.find((t) => t.value === tipo)?.ayuda}</p>

          <AdminFormGroup label={tipo === 'conteo' ? 'Unidades contadas' : 'Cantidad'}>
            <AdminInput
              type="number"
              inputMode="numeric"
              min={tipo === 'conteo' ? 0 : 1}
              step={1}
              value={cantidadTexto}
              onChange={(e) => setCantidadTexto(e.target.value)}
              placeholder={tipo === 'conteo' ? String(actual) : '1'}
              disabled={pending}
              autoFocus
            />
          </AdminFormGroup>

          <div
            className={cn(
              'flex items-center justify-center gap-3 rounded-lg border px-3 py-2.5 text-sm',
              insuficiente ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-zinc-200 bg-zinc-50 text-zinc-700'
            )}
          >
            <span>
              Stock actual: <strong>{actual}</strong>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
            <span>
              Quedará: <strong>{resultante ?? '—'}</strong>
            </span>
          </div>

          <AdminFormGroup label="Motivo">
            <AdminInput
              list={`motivos-${tipo}`}
              value={motivo}
              maxLength={300}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej: Ingreso de mercadería"
              disabled={pending}
            />
            <datalist id={`motivos-${tipo}`}>
              {MOTIVOS[tipo].map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </AdminFormGroup>
        </div>

        <DialogFooter>
          <AdminButton variant="outline" onClick={cerrar} disabled={pending}>
            Cancelar
          </AdminButton>
          <AdminButton onClick={guardar} disabled={pending || !valida || insuficiente}>
            {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Guardar ajuste
          </AdminButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

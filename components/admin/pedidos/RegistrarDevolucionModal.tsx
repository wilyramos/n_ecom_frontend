// File: frontend/components/admin/pedidos/RegistrarDevolucionModal.tsx
'use client';

import { useMemo, useState, useTransition } from 'react';
import { Loader2, Minus, Plus, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  IPedido,
  MedioReembolso,
  MEDIOS_REEMBOLSO,
} from '@/src/modules/checkout/types/pedido.types';
import { registrarDevolucionAction } from '@/src/modules/checkout/actions/admin-pedidos.actions';

interface Props {
  pedido: IPedido;
  onRegistrada: (pedido: IPedido) => void;
}

interface Fila {
  cantidad: number;
  reponerStock: boolean;
}

/** Estados en los que se puede registrar una devolución (igual que el backend) */
const ESTADOS_PERMITIDOS = ['processing', 'shipped', 'delivered'];

const hoyISO = () => new Date().toISOString().slice(0, 10);

/** Medio sugerido según cómo pagó el cliente */
const medioSugerido = (provider?: string): MedioReembolso => {
  const p = (provider || '').toLowerCase();
  if (p === 'efectivo') return 'efectivo';
  if (p === 'transferencia') return 'transferencia';
  return 'pasarela';
};

export function puedeRegistrarDevolucion(pedido: IPedido): boolean {
  return ESTADOS_PERMITIDOS.includes(pedido.status) && pedido.payment?.status === 'approved';
}

export default function RegistrarDevolucionModal({ pedido, onRegistrada }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Unidades que aún se pueden devolver por ítem (lo comprado menos lo ya devuelto)
  const disponibles = useMemo(() => {
    const devueltas = new Map<number, number>();
    for (const d of pedido.devoluciones ?? []) {
      for (const it of d.items) devueltas.set(it.indice, (devueltas.get(it.indice) ?? 0) + it.quantity);
    }
    return pedido.items.map((it, i) => Math.max(0, it.quantity - (devueltas.get(i) ?? 0)));
  }, [pedido]);

  const yaReembolsado = useMemo(
    () => (pedido.devoluciones ?? []).reduce((acc, d) => acc + (d.reembolso?.monto ?? 0), 0),
    [pedido]
  );
  const maxReembolso = Math.max(0, Number((pedido.totalPrice - yaReembolsado).toFixed(2)));

  const [filas, setFilas] = useState<Fila[]>([]);
  const [motivo, setMotivo] = useState('');
  const [conReembolso, setConReembolso] = useState(true);
  const [monto, setMonto] = useState('');
  const [montoEditado, setMontoEditado] = useState(false);
  const [medio, setMedio] = useState<MedioReembolso>(medioSugerido(pedido.payment?.provider));
  const [fecha, setFecha] = useState(hoyISO());
  const [referencia, setReferencia] = useState('');

  const reiniciar = () => {
    setFilas(pedido.items.map(() => ({ cantidad: 0, reponerStock: true })));
    setMotivo('');
    setConReembolso(true);
    setMonto('');
    setMontoEditado(false);
    setMedio(medioSugerido(pedido.payment?.provider));
    setFecha(hoyISO());
    setReferencia('');
  };

  // Monto sugerido: precio de lo devuelto (sin superar el máximo reembolsable)
  const montoSugerido = useMemo(() => {
    const total = filas.reduce((acc, f, i) => acc + f.cantidad * (pedido.items[i]?.price ?? 0), 0);
    return Math.min(maxReembolso, Number(total.toFixed(2)));
  }, [filas, pedido.items, maxReembolso]);

  const montoFinal = montoEditado ? Number(monto) : montoSugerido;
  const unidades = filas.reduce((acc, f) => acc + f.cantidad, 0);

  const cambiarCantidad = (i: number, delta: number) =>
    setFilas((prev) =>
      prev.map((f, idx) =>
        idx === i ? { ...f, cantidad: Math.min(disponibles[i], Math.max(0, f.cantidad + delta)) } : f
      )
    );

  const devolverTodo = () => setFilas((prev) => prev.map((f, i) => ({ ...f, cantidad: disponibles[i] })));

  const error = (() => {
    if (unidades === 0) return 'Selecciona al menos una unidad a devolver.';
    if (motivo.trim().length < 3) return 'Indica el motivo de la devolución.';
    if (conReembolso) {
      if (!Number.isFinite(montoFinal) || montoFinal <= 0) return 'Indica el monto a reembolsar.';
      if (montoFinal > maxReembolso + 0.001) return `El reembolso no puede superar S/ ${maxReembolso.toFixed(2)}.`;
    }
    return null;
  })();

  const enviar = () => {
    if (error) {
      toast.error(error);
      return;
    }
    startTransition(async () => {
      const result = await registrarDevolucionAction({
        pedidoId: pedido._id,
        items: filas
          .map((f, indice) => ({ indice, quantity: f.cantidad, reponerStock: f.reponerStock }))
          .filter((it) => it.quantity > 0),
        motivo: motivo.trim(),
        reembolso: conReembolso
          ? {
              monto: Number(montoFinal.toFixed(2)),
              medio,
              fecha: fecha || undefined,
              referencia: referencia.trim() || undefined,
            }
          : undefined,
      });

      if (!result.success || !result.data) {
        toast.error(result.message || 'No se pudo registrar la devolución.');
        return;
      }
      toast.success(result.message);
      onRegistrada(result.data);
      setOpen(false);
    });
  };

  const nadaPorDevolver = disponibles.every((d) => d === 0);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) reiniciar();
        setOpen(o);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs font-semibold shadow-2xs"
          disabled={nadaPorDevolver}
          title={nadaPorDevolver ? 'Ya se devolvieron todos los productos' : undefined}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Registrar devolución</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[560px] max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-zinc-900">Registrar devolución</DialogTitle>
          <DialogDescription className="text-xs text-zinc-500">
            Pedido <span className="font-semibold text-zinc-800">#{pedido.codigoPedido || pedido.orderNumber}</span>.
            El estado del pedido no cambia; la devolución queda en su historial.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Productos */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-zinc-800">Productos que vuelven</h4>
              <button
                type="button"
                onClick={devolverTodo}
                className="text-[11px] font-semibold text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline"
              >
                Devolver todo
              </button>
            </div>

            <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
              {pedido.items.map((item, i) => {
                const fila = filas[i];
                const max = disponibles[i];
                if (!fila) return null;
                return (
                  <li key={i} className={cn('space-y-2 p-2.5', max === 0 && 'opacity-50')}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-zinc-900">{item.nombre}</p>
                        <p className="text-[11px] text-zinc-500">
                          S/ {item.price.toFixed(2)} c/u ·{' '}
                          {max === 0 ? 'ya devuelto' : `${max} de ${item.quantity} por devolver`}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(i, -1)}
                          disabled={fila.cantidad === 0}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
                          aria-label="Quitar una unidad"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold tabular-nums">{fila.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => cambiarCantidad(i, 1)}
                          disabled={fila.cantidad >= max}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
                          aria-label="Agregar una unidad"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {fila.cantidad > 0 && (
                      <label className="flex cursor-pointer items-center gap-2 text-[11px] text-zinc-600">
                        <Checkbox
                          checked={fila.reponerStock}
                          onCheckedChange={(v) =>
                            setFilas((prev) =>
                              prev.map((f, idx) => (idx === i ? { ...f, reponerStock: v === true } : f))
                            )
                          }
                        />
                        Vuelve al stock en buen estado
                        {!fila.reponerStock && (
                          <span className="text-amber-700">· no se repondrá (dañado/abierto)</span>
                        )}
                      </label>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Motivo */}
          <section className="space-y-1.5">
            <label htmlFor="motivo-devolucion" className="text-xs font-semibold text-zinc-800">
              Motivo
            </label>
            <Textarea
              id="motivo-devolucion"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej.: El cliente se arrepintió de la compra; producto con falla de fábrica…"
              maxLength={500}
              className="min-h-[64px] text-xs"
            />
            <p className="text-[10px] text-zinc-400">Uso interno. El cliente no lo ve.</p>
          </section>

          {/* Reembolso */}
          <section className="space-y-2.5 rounded-lg border border-zinc-200 p-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-800">
              <Checkbox checked={conReembolso} onCheckedChange={(v) => setConReembolso(v === true)} />
              Registrar reembolso al cliente
            </label>

            {conReembolso && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="monto-reembolso" className="text-[11px] font-medium text-zinc-600">
                    Monto (máx. S/ {maxReembolso.toFixed(2)})
                  </label>
                  <Input
                    id="monto-reembolso"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={montoEditado ? monto : montoSugerido ? montoSugerido.toFixed(2) : ''}
                    onChange={(e) => {
                      setMontoEditado(true);
                      setMonto(e.target.value);
                    }}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="medio-reembolso" className="text-[11px] font-medium text-zinc-600">
                    Medio
                  </label>
                  <select
                    id="medio-reembolso"
                    value={medio}
                    onChange={(e) => setMedio(e.target.value as MedioReembolso)}
                    className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2 text-xs"
                  >
                    {Object.entries(MEDIOS_REEMBOLSO).map(([valor, etiqueta]) => (
                      <option key={valor} value={valor}>
                        {etiqueta}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="fecha-reembolso" className="text-[11px] font-medium text-zinc-600">
                    Fecha
                  </label>
                  <Input
                    id="fecha-reembolso"
                    type="date"
                    value={fecha}
                    max={hoyISO()}
                    onChange={(e) => setFecha(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ref-reembolso" className="text-[11px] font-medium text-zinc-600">
                    N.° de operación (opcional)
                  </label>
                  <Input
                    id="ref-reembolso"
                    value={referencia}
                    onChange={(e) => setReferencia(e.target.value)}
                    maxLength={100}
                    className="h-8 text-xs"
                  />
                </div>
                {medio === 'pasarela' && (
                  <p className="text-[11px] text-amber-700 sm:col-span-2">
                    Esto solo lo registra aquí: el reembolso hay que hacerlo también en el panel de la pasarela.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button size="sm" onClick={enviar} disabled={isPending || !!error} className="gap-1.5">
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Registrar devolución
            {unidades > 0 && ` (${unidades} ${unidades === 1 ? 'unidad' : 'unidades'})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

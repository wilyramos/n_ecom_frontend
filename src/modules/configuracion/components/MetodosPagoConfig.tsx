// File: frontend/src/modules/configuracion/components/MetodosPagoConfig.tsx

'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AlertTriangle, ArrowDown, ArrowUp, Loader2, RotateCcw } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminInput } from '@/src/components/admin/layout/admin-form-group';
import { cn } from '@/lib/utils';
import { actualizarConfiguracionPagosAction } from '../actions/configuracion.actions';
import { CONFIG_PAGOS_BLOQUEADA, MENSAJE_CONFIG_BLOQUEADA } from '../edicion';
import type { ClaveMetodoPago, MetodoPago } from '../types/configuracion.types';

/** Variable de entorno que necesita cada pasarela (para el aviso de credenciales) */
const VARIABLE_CREDENCIAL: Partial<Record<ClaveMetodoPago, string>> = {
  culqi: 'CULQI_API_KEY',
  powerpay: 'POWERPAY_SECRET_KEY',
  mercadopago: 'MP_ACCESS_TOKEN',
};

const NOTA: Partial<Record<ClaveMetodoPago, string>> = {
  efectivo: 'Solo aparece si el carrito tiene un iPhone. El descuento de S/ 100 por equipo lo aplica el sistema.',
  mercadopago: 'El recargo se configura en la sección Mercado Pago, más abajo.',
};

export default function MetodosPagoConfig({ metodosIniciales }: { metodosIniciales: MetodoPago[] }) {
  const router = useRouter();
  const [metodos, setMetodos] = useState<MetodoPago[]>(metodosIniciales);
  const [guardando, startGuardar] = useTransition();

  const cambiar = (clave: ClaveMetodoPago, cambios: Partial<MetodoPago>) =>
    setMetodos((prev) =>
      prev.map((m) =>
        m.clave === clave
          ? { ...m, ...cambios, disponible: (cambios.habilitado ?? m.habilitado) && m.credenciales }
          : m
      )
    );

  const mover = (indice: number, direccion: -1 | 1) =>
    setMetodos((prev) => {
      const destino = indice + direccion;
      if (destino < 0 || destino >= prev.length) return prev;
      const copia = [...prev];
      [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
      return copia;
    });

  // Se compara lo editable y la posición (el campo "orden" se recalcula al guardar)
  const firma = (lista: MetodoPago[]) =>
    JSON.stringify(lista.map((m) => [m.clave, m.habilitado, m.nombre.trim(), m.descripcion.trim()]));
  const hayCambios = firma(metodos) !== firma(metodosIniciales);
  const disponibles = metodos.filter((m) => m.disponible).length;
  const nombreInvalido = metodos.find((m) => m.nombre.trim().length < 2);

  const guardar = () => {
    if (CONFIG_PAGOS_BLOQUEADA) return;
    if (disponibles === 0) return toast.error('Debe quedar al menos un método de pago disponible.');
    if (nombreInvalido) return toast.error('Cada método debe tener un nombre de al menos 2 caracteres.');

    startGuardar(async () => {
      const res = await actualizarConfiguracionPagosAction({
        metodos: metodos.map((m, i) => ({
          clave: m.clave,
          habilitado: m.habilitado,
          nombre: m.nombre.trim(),
          descripcion: m.descripcion.trim(),
          orden: i + 1,
        })),
      });
      if (res.success) {
        toast.success('Métodos de pago actualizados');
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
        {metodos.map((m, i) => (
          <li key={m.clave} className={cn('flex gap-3 p-3', !m.habilitado && 'bg-zinc-50/70')}>
            <div className="flex flex-col gap-0.5 pt-1">
              <button
                type="button"
                onClick={() => mover(i, -1)}
                disabled={i === 0 || guardando}
                className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                title="Subir"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => mover(i, 1)}
                disabled={i === metodos.length - 1 || guardando}
                className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                title="Bajar"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-zinc-400">{m.clave}</span>
                {m.disponible ? (
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                    Visible en el checkout
                  </span>
                ) : (
                  <span className="rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-zinc-500">
                    Oculto
                  </span>
                )}
                {!m.credenciales && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-amber-700">
                    <AlertTriangle className="h-3 w-3" />
                    Faltan credenciales ({VARIABLE_CREDENCIAL[m.clave]})
                  </span>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                <AdminInput
                  value={m.nombre}
                  maxLength={60}
                  onChange={(e) => cambiar(m.clave, { nombre: e.target.value })}
                  placeholder="Nombre que ve el cliente"
                  disabled={guardando}
                  aria-label={`Nombre de ${m.clave}`}
                />
                <AdminInput
                  value={m.descripcion}
                  maxLength={140}
                  onChange={(e) => cambiar(m.clave, { descripcion: e.target.value })}
                  placeholder="Descripción corta (opcional)"
                  disabled={guardando}
                  aria-label={`Descripción de ${m.clave}`}
                />
              </div>
              {NOTA[m.clave] && <p className="text-[11px] text-zinc-500">{NOTA[m.clave]}</p>}
            </div>

            <div className="pt-1">
              <Switch
                checked={m.habilitado}
                onCheckedChange={(habilitado) => cambiar(m.clave, { habilitado })}
                disabled={guardando}
                aria-label={`Habilitar ${m.nombre}`}
              />
            </div>
          </li>
        ))}
      </ul>

      {disponibles === 0 && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <AlertTriangle className="h-3.5 w-3.5" /> Debe quedar al menos un método visible en el checkout.
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        {CONFIG_PAGOS_BLOQUEADA && (
          <span className="mr-auto text-xs text-zinc-500">{MENSAJE_CONFIG_BLOQUEADA}</span>
        )}
        <AdminButton
          variant="outline"
          size="sm"
          icon={RotateCcw}
          onClick={() => setMetodos(metodosIniciales)}
          disabled={!hayCambios || guardando}
        >
          Descartar
        </AdminButton>
        <AdminButton size="sm" onClick={guardar} disabled={CONFIG_PAGOS_BLOQUEADA || !hayCambios || guardando || disponibles === 0}>
          {guardando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Guardar cambios
        </AdminButton>
      </div>
    </div>
  );
}

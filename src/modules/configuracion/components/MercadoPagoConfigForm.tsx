// File: frontend/src/modules/configuracion/components/MercadoPagoConfigForm.tsx

'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { actualizarConfiguracionPagosAction } from '../actions/configuracion.actions';
import type { ConfiguracionPagos } from '../services/configuracion.service';

const EJEMPLO_BASE = 1000;

export default function MercadoPagoConfigForm({ valorInicial }: { valorInicial: ConfiguracionPagos }) {
  const [valor, setValor] = useState<string>(String(valorInicial.mpRecargoPorcentaje));
  const [habilitado, setHabilitado] = useState(valorInicial.mercadopagoHabilitado);
  const [estado, setEstado] = useState(valorInicial);
  const [guardando, setGuardando] = useState(false);

  const numero = Number(valor);
  const recargoValido = valor !== '' && Number.isFinite(numero) && numero >= 0 && numero <= 100;
  const recargoEjemplo = recargoValido ? EJEMPLO_BASE * (numero / 100) : 0;

  // Requisitos para que Mercado Pago aparezca en el checkout
  const requisitos = [
    { texto: 'Credenciales de Mercado Pago cargadas en el servidor (MP_ACCESS_TOKEN)', ok: estado.mercadopagoCredenciales },
    { texto: 'Recargo válido (entre 0 y 100 %)', ok: recargoValido },
    { texto: 'Mercado Pago habilitado en esta configuración', ok: habilitado },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recargoValido) {
      toast.error('Ingresa un porcentaje entre 0 y 100.');
      return;
    }
    setGuardando(true);
    const res = await actualizarConfiguracionPagosAction({ mpRecargoPorcentaje: numero, mercadopagoHabilitado: habilitado });
    setGuardando(false);
    if (res.success) {
      toast.success(res.message);
      setEstado((prev) => ({
        ...prev,
        mpRecargoPorcentaje: numero,
        mercadopagoHabilitado: habilitado,
        mercadopagoDisponible: prev.mercadopagoCredenciales && habilitado,
      }));
    } else {
      toast.error(res.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md">
      <div className="flex items-start justify-between gap-4 rounded-md border border-zinc-200 p-3">
        <div className="space-y-0.5">
          <Label htmlFor="mpHabilitado">Mostrar Mercado Pago en el checkout</Label>
          <p className="text-xs text-neutral-500">Solo aparece si todos los requisitos están cumplidos.</p>
        </div>
        <Switch id="mpHabilitado" checked={habilitado} onCheckedChange={setHabilitado} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="mpRecargo">Recargo por pagar con Mercado Pago (%)</Label>
        <Input
          id="mpRecargo"
          type="number"
          inputMode="decimal"
          min={0}
          max={100}
          step="0.01"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
        <p className="text-xs text-neutral-500">
          Lo paga el cliente al elegir Mercado Pago. Aplica a los pedidos nuevos desde que se guarda.
        </p>
      </div>

      <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700">
        Ejemplo: en un pedido de S/ {EJEMPLO_BASE.toFixed(2)} el recargo sería{' '}
        <strong>S/ {recargoEjemplo.toFixed(2)}</strong>, con total de{' '}
        <strong>S/ {(EJEMPLO_BASE + recargoEjemplo).toFixed(2)}</strong>.
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-900">Estado de la configuración</p>
        <ul className="space-y-1.5">
          {requisitos.map((req) => (
            <li key={req.texto} className="flex items-start gap-2 text-xs text-zinc-700">
              {req.ok ? (
                <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden />
              ) : (
                <Circle className="mt-px h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden />
              )}
              <span className={cn(!req.ok && 'text-zinc-500')}>{req.texto}</span>
            </li>
          ))}
        </ul>
        <p className={cn('text-xs font-medium', estado.mercadopagoDisponible ? 'text-emerald-700' : 'text-zinc-500')}>
          {estado.mercadopagoDisponible
            ? 'Mercado Pago está visible en el checkout.'
            : 'Mercado Pago está oculto en el checkout hasta cumplir los requisitos.'}
        </p>
      </div>

      <Button type="submit" disabled={guardando || !recargoValido}>
        {guardando ? 'Guardando...' : 'Guardar'}
      </Button>
    </form>
  );
}

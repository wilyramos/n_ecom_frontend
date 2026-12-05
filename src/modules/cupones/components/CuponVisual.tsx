// File: frontend/src/modules/cupones/components/CuponVisual.tsx

import { Gift } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TipoCupon } from '../types/cupon.types';

export interface CuponVisualData {
  codigo: string;
  descripcion?: string;
  tipo: TipoCupon;
  valor: number;
  montoMinimo?: number;
  /** "YYYY-MM-DD" o ISO */
  fechaFin?: string | null;
  usosPorCliente?: number | null;
}

const formatFecha = (fecha: string) => {
  // "YYYY-MM-DD" se interpreta como fecha local de Lima (sin desfase de zona horaria)
  const d = /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? new Date(`${fecha}T12:00:00-05:00`) : new Date(fecha);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });
};

export const textoDescuento = (tipo: TipoCupon, valor: number) => {
  if (!Number.isFinite(valor) || valor <= 0) return tipo === 'porcentaje' ? '—% OFF' : 'S/ — OFF';
  return tipo === 'porcentaje' ? `${valor}% OFF` : `S/ ${valor.toFixed(2)} OFF`;
};

/**
 * Representación visual del cupón. Es el mismo diseño que se envía por correo
 * (backend: src/emails/CuponEmailResend.ts → cuponVisualHtml).
 */
export default function CuponVisual({ cupon, className }: { cupon: CuponVisualData; className?: string }) {
  const condiciones: string[] = [];
  if (cupon.montoMinimo && cupon.montoMinimo > 0) condiciones.push(`Compra mínima S/ ${cupon.montoMinimo.toFixed(2)}`);
  if (cupon.fechaFin) {
    const fin = formatFecha(cupon.fechaFin);
    if (fin) condiciones.push(`Válido hasta el ${fin}`);
  }
  if (cupon.usosPorCliente) condiciones.push(`${cupon.usosPorCliente} uso(s) por cliente`);

  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-zinc-950 px-6 py-7 text-center text-white', className)}>
      {/* Muescas laterales de "ticket" */}
      <span className="absolute left-0 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      <span className="absolute right-0 top-1/2 h-6 w-6 translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />

      <div className="mb-1.5 flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-zinc-400">
        <Gift className="h-3 w-3" /> Cupón de descuento
      </div>
      <p className="text-4xl font-extrabold leading-tight">{textoDescuento(cupon.tipo, cupon.valor)}</p>
      {cupon.descripcion && <p className="mt-1.5 text-sm text-zinc-300">{cupon.descripcion}</p>}

      <div className="mt-4 inline-block rounded-xl border-2 border-dashed border-white px-6 py-2.5">
        <span className="font-mono text-2xl font-bold tracking-[0.25em]">{cupon.codigo || 'CODIGO'}</span>
      </div>

      {condiciones.length > 0 && (
        <p className="mt-4 text-[11px] text-zinc-400">{condiciones.join(' · ')}</p>
      )}
    </div>
  );
}

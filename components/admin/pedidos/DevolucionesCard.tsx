// File: frontend/components/admin/pedidos/DevolucionesCard.tsx
'use client';

import { RotateCcw } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { IDevolucion, IPedido, MEDIOS_REEMBOLSO } from '@/src/modules/checkout/types/pedido.types';

const nombreUsuario = (r: IDevolucion['registradoPor']) =>
  r && typeof r === 'object' ? `${r.nombre ?? ''} ${r.apellidos ?? ''}`.trim() : '';

export default function DevolucionesCard({ pedido }: { pedido: IPedido }) {
  const devoluciones = pedido.devoluciones ?? [];
  if (devoluciones.length === 0) return null;

  const totalReembolsado = devoluciones.reduce((acc, d) => acc + (d.reembolso?.monto ?? 0), 0);
  const ordenadas = [...devoluciones].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <AdminCardWrapper padding="default">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
        <div className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4 text-zinc-500" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
            Devoluciones ({devoluciones.length})
          </h3>
        </div>
        {totalReembolsado > 0 && (
          <span className="text-[11px] font-semibold text-rose-700">
            Reembolsado: S/ {totalReembolsado.toFixed(2)}
          </span>
        )}
      </div>

      <ul className="divide-y divide-zinc-100">
        {ordenadas.map((d, idx) => {
          const quien = nombreUsuario(d.registradoPor);
          return (
            <li key={d._id ?? idx} className="space-y-1.5 py-3 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[11px] text-zinc-500">
                  {formatDate(d.createdAt)}
                  {quien && ` · ${quien}`}
                </span>
                {d.reembolso && (
                  <span className="text-xs font-semibold text-zinc-900">
                    − S/ {d.reembolso.monto.toFixed(2)}
                  </span>
                )}
              </div>

              <ul className="space-y-0.5">
                {d.items.map((it, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 text-xs text-zinc-800">
                    <span className="truncate">
                      {it.quantity} × {it.nombre}
                    </span>
                    {it.reponerStock === false ? (
                      <span className="shrink-0 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                        No repuesto
                      </span>
                    ) : (
                      <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                        Al stock
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {d.motivo && <p className="text-[11px] italic text-zinc-500">“{d.motivo}”</p>}

              {d.reembolso && (
                <p className="text-[11px] text-zinc-500">
                  Reembolso por {MEDIOS_REEMBOLSO[d.reembolso.medio] ?? d.reembolso.medio}
                  {d.reembolso.fecha && ` el ${new Date(d.reembolso.fecha).toLocaleDateString('es-PE', { timeZone: 'UTC' })}`}
                  {d.reembolso.referencia && ` · Op. ${d.reembolso.referencia}`}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </AdminCardWrapper>
  );
}

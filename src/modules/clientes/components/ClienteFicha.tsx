// File: frontend/src/modules/clientes/components/ClienteFicha.tsx
// Server Component: ficha completa del cliente (solo lectura)

import Link from 'next/link';
import {
  ArrowLeft,
  CalendarDays,
  DollarSign,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Receipt,
  ShoppingBag,
  Store,
  Tag,
  UserCheck,
  UserRound,
} from 'lucide-react';

import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { AdminStatsRow } from '@/src/components/admin/layout/admin-stats-row';
import { AdminStatusBadge } from '@/src/components/admin/layout/admin-status-badge';
import {
  AdminTable,
  AdminTableHead,
  AdminTableHeaderCell,
  AdminTableCell,
  AdminTableEmpty,
} from '@/src/components/admin/layout/admin-table';
import { formatDate } from '@/lib/utils';
import type { IClienteDetalle } from '../types/cliente.types';

const soles = (n: number) =>
  `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const ESTADO_VENTA_POS: Record<string, string> = {
  COMPLETED: 'Completada',
  REFUNDED: 'Devuelta',
  PARTIALLY_REFUNDED: 'Devolución parcial',
  CANCELED: 'Anulada',
  PENDING: 'Pendiente',
};

function Dato({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
      <div className="min-w-0">
        <p className="text-[10.5px] uppercase tracking-wide text-zinc-400">{label}</p>
        <div className="text-xs text-zinc-900 break-words">{children}</div>
      </div>
    </div>
  );
}

export default function ClienteFicha({ cliente }: { cliente: IClienteDetalle }) {
  const { perfil, estadisticas: e } = cliente;
  const nombre = [perfil.nombre, perfil.apellidos].filter(Boolean).join(' ') || 'Sin nombre';

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/admin/clientes" className="text-zinc-400 hover:text-zinc-900" title="Volver a clientes">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <span className="text-xs font-semibold text-zinc-900 truncate">{nombre}</span>
            {perfil.registrado ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                <UserCheck className="h-3 w-3" /> Registrado
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-zinc-500">
                <UserRound className="h-3 w-3" /> Invitado
              </span>
            )}
            {perfil.cuentaActiva === false && (
              <span className="rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-rose-700">
                Cuenta dada de baja
              </span>
            )}
          </div>
        }
      >
        {null}
      </AdminActionBar>

      <AdminStatsRow
        stats={[
          { label: 'Total gastado', value: soles(e.totalGastado), icon: DollarSign, iconColor: 'emerald', hint: 'online' },
          {
            label: 'Pedidos pagados',
            value: e.pedidosPagados,
            icon: ShoppingBag,
            iconColor: 'indigo',
            hint: e.pedidos > e.pedidosPagados ? `de ${e.pedidos}` : undefined,
          },
          { label: 'Ticket promedio', value: soles(e.ticketPromedio), icon: Receipt, iconColor: 'blue' },
          {
            label: 'Compras en tienda',
            value: e.comprasPos,
            icon: Store,
            iconColor: 'amber',
            hint: e.comprasPos ? soles(e.totalPos) : undefined,
          },
        ]}
      />

      <div className="grid gap-2.5 lg:grid-cols-3 items-start">
        {/* Perfil */}
        <AdminCardWrapper padding="sm" title="Datos del cliente" className="border-zinc-200/80 shadow-2xs">
          <div className="space-y-3">
            <Dato icon={Mail} label="Correo">{perfil.email}</Dato>
            <Dato icon={Phone} label="Teléfono">{perfil.telefono || '—'}</Dato>
            <Dato icon={UserRound} label="Documento">
              {perfil.numeroDocumento ? `${perfil.tipoDocumento ?? ''} ${perfil.numeroDocumento}`.trim() : '—'}
            </Dato>
            <Dato icon={CalendarDays} label="Cliente desde">
              {perfil.fechaRegistro
                ? `${formatDate(perfil.fechaRegistro)} (registro)`
                : e.primerPedido
                  ? `${formatDate(e.primerPedido)} (primer pedido)`
                  : '—'}
            </Dato>
            <Dato icon={ShoppingBag} label="Último pedido">{e.ultimoPedido ? formatDate(e.ultimoPedido) : '—'}</Dato>
            {perfil.rol && perfil.rol !== 'cliente' && (
              <p className="rounded-md bg-amber-50 border border-amber-200 px-2 py-1.5 text-[11px] text-amber-800">
                Esta cuenta tiene rol de <strong>{perfil.rol}</strong>.
              </p>
            )}
            {perfil.registrado && (
              <Link
                href={`/admin/users?${new URLSearchParams({ email: perfil.email })}`}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-600 hover:text-zinc-900"
              >
                Editar cuenta en Usuarios <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>
        </AdminCardWrapper>

        {/* Productos más comprados */}
        <AdminCardWrapper
          padding="sm"
          title="Productos más comprados"
          description="Solo pedidos pagados"
          className="border-zinc-200/80 shadow-2xs"
        >
          {cliente.productos.length === 0 ? (
            <p className="text-xs text-zinc-400 py-4 text-center">Sin compras pagadas</p>
          ) : (
            <ul className="space-y-2.5">
              {cliente.productos.map((p) => (
                <li key={`${p.productId}-${p.variante}`} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-900 truncate" title={p.nombre}>{p.nombre}</p>
                    <p className="text-[10.5px] text-zinc-400 truncate">
                      {p.variante ? `${p.variante} · ` : ''}
                      {p.cantidad} unid.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-zinc-950 shrink-0">{soles(p.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </AdminCardWrapper>

        {/* Direcciones y cupones */}
        <div className="space-y-2.5">
          <AdminCardWrapper padding="sm" title="Direcciones de envío" className="border-zinc-200/80 shadow-2xs">
            {cliente.direcciones.length === 0 ? (
              <p className="text-xs text-zinc-400 py-2 text-center">Sin envíos registrados</p>
            ) : (
              <ul className="space-y-2.5">
                {cliente.direcciones.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <div className="min-w-0 text-xs">
                      <p className="text-zinc-900">
                        {d.direccion} {d.numero}
                      </p>
                      <p className="text-[10.5px] text-zinc-400">
                        {d.distrito}, {d.provincia}, {d.departamento} · {d.usos} envío(s)
                      </p>
                      {d.referencia && <p className="text-[10.5px] text-zinc-400 italic">Ref.: {d.referencia}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </AdminCardWrapper>

          <AdminCardWrapper padding="sm" title="Cupones usados" className="border-zinc-200/80 shadow-2xs">
            {cliente.cupones.length === 0 ? (
              <p className="text-xs text-zinc-400 py-2 text-center">No ha usado cupones</p>
            ) : (
              <ul className="space-y-2">
                {cliente.cupones.map((c) => (
                  <li key={c.codigo} className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-zinc-800">
                      <Tag className="h-3 w-3 text-zinc-400" /> {c.codigo}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {c.usos} uso(s) · −{soles(c.descuentoTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </AdminCardWrapper>
        </div>
      </div>

      {/* Pedidos online */}
      <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
        <div className="px-4 py-3 border-b border-zinc-100">
          <h3 className="text-sm font-semibold text-zinc-900">Pedidos online</h3>
          <p className="text-xs text-zinc-500">
            {e.pedidos} pedido(s){e.pedidosCancelados ? ` · ${e.pedidosCancelados} cancelado(s)` : ''}
          </p>
        </div>
        <AdminTable className="min-w-[860px]">
          <AdminTableHead>
            <tr>
              <AdminTableHeaderCell width="140px">Código</AdminTableHeaderCell>
              <AdminTableHeaderCell width="120px">Fecha</AdminTableHeaderCell>
              <AdminTableHeaderCell width="80px" align="center">Unid.</AdminTableHeaderCell>
              <AdminTableHeaderCell width="100px">Entrega</AdminTableHeaderCell>
              <AdminTableHeaderCell width="140px">Pago</AdminTableHeaderCell>
              <AdminTableHeaderCell width="120px" align="right">Total</AdminTableHeaderCell>
              <AdminTableHeaderCell width="130px">Estado</AdminTableHeaderCell>
              <AdminTableHeaderCell width="50px" align="right">Ver</AdminTableHeaderCell>
            </tr>
          </AdminTableHead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {cliente.pedidos.length === 0 ? (
              <AdminTableEmpty title="Sin pedidos online" description="Este cliente aún no ha comprado en la tienda online." colSpan={8} />
            ) : (
              cliente.pedidos.map((p) => {
                const slug = p.codigoPedido || p.orderNumber || p._id;
                return (
                  <tr key={p._id} className="hover:bg-zinc-50/60 transition-colors text-xs">
                    <AdminTableCell>
                      <Link href={`/admin/pedidos/${slug}`} className="font-semibold text-zinc-950 hover:underline">
                        #{p.codigoPedido || p.orderNumber}
                      </Link>
                    </AdminTableCell>
                    <AdminTableCell className="text-zinc-500 text-[11.5px]">{formatDate(p.createdAt)}</AdminTableCell>
                    <AdminTableCell align="center">{p.items}</AdminTableCell>
                    <AdminTableCell className="text-zinc-700">{p.deliveryMethod === 'pickup' ? 'Recojo' : 'Envío'}</AdminTableCell>
                    <AdminTableCell>
                      <div className="flex flex-col gap-0.5 items-start">
                        <span className="text-[10.5px] font-semibold uppercase text-zinc-500">{p.paymentProvider}</span>
                        <AdminStatusBadge status={p.paymentStatus} />
                      </div>
                    </AdminTableCell>
                    <AdminTableCell align="right" bold>
                      <div className="flex flex-col items-end">
                        <span>{soles(p.totalPrice)}</span>
                        {p.cupon && <span className="text-[10px] font-normal font-mono text-zinc-400">{p.cupon}</span>}
                      </div>
                    </AdminTableCell>
                    <AdminTableCell>
                      <AdminStatusBadge status={p.status} />
                    </AdminTableCell>
                    <AdminTableCell align="right">
                      <Link
                        href={`/admin/pedidos/${slug}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                        title="Ver pedido"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </AdminTableCell>
                  </tr>
                );
              })
            )}
          </tbody>
        </AdminTable>
      </AdminCardWrapper>

      {/* Compras en tienda (POS) */}
      {cliente.ventasPos.length > 0 && (
        <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
          <div className="px-4 py-3 border-b border-zinc-100">
            <h3 className="text-sm font-semibold text-zinc-900">Compras en tienda (POS)</h3>
            <p className="text-xs text-zinc-500">Relacionadas por cuenta, correo o documento</p>
          </div>
          <AdminTable className="min-w-[640px]">
            <AdminTableHead>
              <tr>
                <AdminTableHeaderCell width="160px">Comprobante</AdminTableHeaderCell>
                <AdminTableHeaderCell width="120px">Fecha</AdminTableHeaderCell>
                <AdminTableHeaderCell width="110px">Pago</AdminTableHeaderCell>
                <AdminTableHeaderCell width="120px" align="right">Total</AdminTableHeaderCell>
                <AdminTableHeaderCell width="130px">Estado</AdminTableHeaderCell>
              </tr>
            </AdminTableHead>
            <tbody className="divide-y divide-zinc-100 bg-white">
              {cliente.ventasPos.map((v) => (
                <tr key={v._id} className="hover:bg-zinc-50/60 transition-colors text-xs">
                  <AdminTableCell className="font-medium text-zinc-900">
                    {v.receiptType} {v.receiptNumber ?? ''}
                  </AdminTableCell>
                  <AdminTableCell className="text-zinc-500 text-[11.5px]">{formatDate(v.createdAt)}</AdminTableCell>
                  <AdminTableCell className="text-zinc-700">{v.paymentMethod}</AdminTableCell>
                  <AdminTableCell align="right" bold>{soles(v.totalPrice)}</AdminTableCell>
                  <AdminTableCell className="text-zinc-700">{ESTADO_VENTA_POS[v.status] ?? v.status}</AdminTableCell>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminCardWrapper>
      )}
    </AdminPageContainer>
  );
}

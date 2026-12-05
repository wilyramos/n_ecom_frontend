// File: frontend/src/modules/cupones/components/EnviarCuponDialog.tsx

'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Loader2, Mail, Send } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminFormGroup } from '@/src/components/admin/layout/admin-form-group';
import { enviarCuponAction } from '../actions/cupones.actions';
import CuponVisual, { type CuponVisualData } from './CuponVisual';

const MAX_CORREOS = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Separa por comas, punto y coma, espacios o saltos de línea */
const parsearCorreos = (texto: string) =>
  [...new Set(texto.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];

const textareaClass =
  'w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-slate-400 transition-colors resize-none';

export default function EnviarCuponDialog({
  cuponId,
  cupon,
  activo,
  vencido,
}: {
  cuponId: string;
  cupon: CuponVisualData;
  activo: boolean;
  vencido: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [correosTexto, setCorreosTexto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [pending, startTransition] = useTransition();

  const correos = parsearCorreos(correosTexto);
  const invalidos = correos.filter((c) => !EMAIL_RE.test(c));
  const bloqueado = !activo || vencido;

  const enviar = () => {
    if (correos.length === 0) return toast.error('Ingresa al menos un correo');
    if (invalidos.length > 0) return toast.error(`Correo no válido: ${invalidos[0]}`);
    if (correos.length > MAX_CORREOS) return toast.error(`Máximo ${MAX_CORREOS} correos por envío`);

    startTransition(async () => {
      const res = await enviarCuponAction(cuponId, { emails: correos, mensaje: mensaje.trim() || undefined });
      if (res.success) {
        toast.success(res.message ?? 'Cupón enviado');
        if (res.data?.fallidos?.length) {
          toast.warning(`No se pudo enviar a: ${res.data.fallidos.join(', ')}`);
        } else {
          setOpen(false);
          setCorreosTexto('');
          setMensaje('');
        }
      } else {
        toast.error(res.message ?? 'No se pudo enviar el cupón');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <AdminButton
          variant="primary"
          size="sm"
          icon={Mail}
          disabled={bloqueado}
          title={bloqueado ? (vencido ? 'El cupón está vencido' : 'El cupón está inactivo') : 'Enviar por correo'}
          className="w-full"
        >
          Enviar por correo
        </AdminButton>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Enviar cupón {cupon.codigo}</DialogTitle>
          <DialogDescription>
            Cada destinatario recibe un correo individual con este diseño.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <CuponVisual cupon={cupon} />

          <AdminFormGroup label={`Correos (${correos.length}/${MAX_CORREOS})`}>
            <textarea
              rows={3}
              value={correosTexto}
              onChange={(e) => setCorreosTexto(e.target.value)}
              placeholder="cliente1@correo.com, cliente2@correo.com"
              className={textareaClass}
              disabled={pending}
            />
            {invalidos.length > 0 && (
              <p className="text-[11px] text-rose-600">No válido(s): {invalidos.join(', ')}</p>
            )}
          </AdminFormGroup>

          <AdminFormGroup label="Mensaje (opcional)">
            <textarea
              rows={3}
              maxLength={500}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="¡Gracias por tu compra! Aquí tienes un descuento para tu próximo pedido."
              className={textareaClass}
              disabled={pending}
            />
          </AdminFormGroup>
        </div>

        <DialogFooter>
          <AdminButton variant="outline" onClick={() => setOpen(false)} disabled={pending}>
            Cancelar
          </AdminButton>
          <AdminButton onClick={enviar} disabled={pending || correos.length === 0}>
            {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Enviar
          </AdminButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// File: frontend/src/modules/clientes/components/ClienteAcciones.tsx
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Pencil, UserX } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminFormGroup, AdminInput, AdminSelect } from '@/src/components/admin/layout/admin-form-group';
import { adminUpdateUserAction, softDeleteUserAction } from '@/actions/users-actions';
import type { IClienteDetalle } from '../types/cliente.types';

/** Editar datos o dar de baja la cuenta de un cliente registrado (solo administradores, como antes) */
export default function ClienteAcciones({ perfil }: { perfil: IClienteDetalle['perfil'] }) {
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!perfil.userId || perfil.cuentaActiva === false) return null;
  const userId = perfil.userId;

  const guardar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await adminUpdateUserAction(userId, { success: false }, formData);
      if (res.success) {
        toast.success('Datos del cliente actualizados');
        setEditando(false);
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo actualizar');
      }
    });
  };

  const darDeBaja = () => {
    if (!confirm('¿Dar de baja la cuenta de este cliente? No podrá iniciar sesión, pero se conserva su historial de pedidos.')) return;
    startTransition(async () => {
      const res = await softDeleteUserAction(userId, { success: false });
      if (res.success) {
        toast.success('Cuenta dada de baja');
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo dar de baja');
      }
    });
  };

  return (
    <>
      <div className="flex flex-wrap gap-2 pt-1">
        <AdminButton variant="outline" size="sm" icon={Pencil} onClick={() => setEditando(true)} disabled={pending}>
          Editar datos
        </AdminButton>
        <AdminButton variant="ghost" size="sm" icon={UserX} onClick={darDeBaja} disabled={pending} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
          Dar de baja
        </AdminButton>
      </div>

      <Dialog open={editando} onOpenChange={(o) => !pending && setEditando(o)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Editar datos del cliente</DialogTitle>
            <DialogDescription>{perfil.email} (el correo no se puede cambiar)</DialogDescription>
          </DialogHeader>
          <form onSubmit={guardar} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminFormGroup label="Nombre">
                <AdminInput name="nombre" defaultValue={perfil.nombre ?? ''} required disabled={pending} />
              </AdminFormGroup>
              <AdminFormGroup label="Apellidos">
                <AdminInput name="apellidos" defaultValue={perfil.apellidos ?? ''} disabled={pending} />
              </AdminFormGroup>
            </div>
            <AdminFormGroup label="Teléfono">
              <AdminInput name="telefono" type="tel" defaultValue={perfil.telefono ?? ''} disabled={pending} />
            </AdminFormGroup>
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminFormGroup label="Tipo de documento">
                <AdminSelect name="tipoDocumento" defaultValue={perfil.tipoDocumento ?? 'DNI'} disabled={pending}>
                  <option value="DNI">DNI</option>
                  <option value="RUC">RUC</option>
                  <option value="CE">CE</option>
                </AdminSelect>
              </AdminFormGroup>
              <AdminFormGroup label="N° de documento">
                <AdminInput name="numeroDocumento" defaultValue={perfil.numeroDocumento ?? ''} disabled={pending} />
              </AdminFormGroup>
            </div>
            <DialogFooter>
              <AdminButton type="button" variant="outline" onClick={() => setEditando(false)} disabled={pending}>
                Cancelar
              </AdminButton>
              <AdminButton type="submit" disabled={pending}>
                {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Guardar
              </AdminButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

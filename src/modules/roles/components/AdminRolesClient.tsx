// File: frontend/src/modules/roles/components/AdminRolesClient.tsx

'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { KeyRound, Loader2, Lock, Pencil, Plus, Trash2, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { AdminFormGroup, AdminInput, AdminSelect } from '@/src/components/admin/layout/admin-form-group';
import {
  AdminTable,
  AdminTableHead,
  AdminTableHeaderCell,
  AdminTableCell,
  AdminTableEmpty,
} from '@/src/components/admin/layout/admin-table';
import { cn } from '@/lib/utils';
import { actualizarRolAction, crearRolAction, eliminarRolAction } from '../actions/roles.actions';
import type { CatalogoPermisos, Permiso, RolBase, RolInput, RolPersonalizado } from '../types/roles.types';

interface Props {
  catalogo: CatalogoPermisos;
  roles: RolPersonalizado[];
  misPermisos: Permiso[];
}

const VACIO: RolInput = { nombre: '', descripcion: '', rolBase: 'administrador', permisos: [] };

const AYUDA_ROL_BASE: Record<RolBase, string> = {
  administrador: 'Entra al panel de administración. Las secciones de esta lista dependen de los permisos marcados.',
  vendedor: 'Entra al punto de venta (POS). No entra al panel de administración.',
  colaborador: 'Acceso de personal (marcaje de asistencia). No entra al panel de administración.',
};

export default function AdminRolesClient({ catalogo, roles, misPermisos }: Props) {
  const router = useRouter();
  const [editando, setEditando] = useState<RolPersonalizado | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [form, setForm] = useState<RolInput>(VACIO);
  const [pending, startTransition] = useTransition();

  const nombrePermiso = useMemo(
    () => Object.fromEntries(catalogo.permisos.map((p) => [p.clave, p.nombre])) as Record<Permiso, string>,
    [catalogo]
  );
  const grupos = useMemo(() => {
    const mapa = new Map<string, CatalogoPermisos['permisos']>();
    catalogo.permisos.forEach((p) => mapa.set(p.grupo, [...(mapa.get(p.grupo) ?? []), p]));
    return [...mapa.entries()];
  }, [catalogo]);
  const nombreBase = (clave: RolBase) => catalogo.rolesBase.find((r) => r.clave === clave)?.nombre ?? clave;

  const abrir = (rol: RolPersonalizado | null) => {
    setEditando(rol);
    setForm(rol ? { nombre: rol.nombre, descripcion: rol.descripcion, rolBase: rol.rolBase, permisos: rol.permisos } : VACIO);
    setAbierto(true);
  };

  const togglePermiso = (p: Permiso) =>
    setForm((f) => ({ ...f, permisos: f.permisos.includes(p) ? f.permisos.filter((x) => x !== p) : [...f.permisos, p] }));

  const guardar = () => {
    if (form.nombre.trim().length < 3) return toast.error('El nombre debe tener al menos 3 caracteres.');
    startTransition(async () => {
      const input = { ...form, nombre: form.nombre.trim(), descripcion: form.descripcion?.trim() };
      const res = editando ? await actualizarRolAction(editando._id, input) : await crearRolAction(input);
      if (res.success) {
        toast.success(editando ? 'Rol actualizado' : 'Rol creado');
        setAbierto(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  const eliminar = (rol: RolPersonalizado) => {
    if (!confirm(`¿Eliminar el rol "${rol.nombre}"?`)) return;
    startTransition(async () => {
      const res = await eliminarRolAction(rol._id);
      if (res.success) {
        toast.success('Rol eliminado');
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  // Un rol con permisos que el usuario no tiene no se puede editar ni eliminar (el backend también lo impide)
  const puedeGestionar = (rol: RolPersonalizado) => rol.permisos.every((p) => misPermisos.includes(p));

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-900">Roles y permisos</span>
          </div>
        }
      >
        <AdminButton size="sm" icon={Plus} onClick={() => abrir(null)}>
          Nuevo rol
        </AdminButton>
      </AdminActionBar>

      {/* Roles personalizados */}
      <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
        <div className="border-b border-zinc-100 px-4 py-3">
          <h3 className="text-sm font-semibold text-zinc-900">Roles personalizados</h3>
          <p className="text-xs text-zinc-500">
            Se asignan desde <strong>Equipo</strong>. Un miembro con rol personalizado tiene solo los permisos marcados.
          </p>
        </div>
        <AdminTable className="min-w-[760px]">
          <AdminTableHead>
            <tr>
              <AdminTableHeaderCell width="220px">Rol</AdminTableHeaderCell>
              <AdminTableHeaderCell width="130px">Rol base</AdminTableHeaderCell>
              <AdminTableHeaderCell>Permisos</AdminTableHeaderCell>
              <AdminTableHeaderCell width="90px" align="center">Usuarios</AdminTableHeaderCell>
              <AdminTableHeaderCell width="80px" align="right">Acciones</AdminTableHeaderCell>
            </tr>
          </AdminTableHead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {roles.length === 0 ? (
              <AdminTableEmpty
                title="Aún no hay roles personalizados"
                description="Crea uno para dar a un miembro del equipo solo los permisos que necesita (por ejemplo, un administrador sin acceso a la configuración de pagos)."
                colSpan={5}
              />
            ) : (
              roles.map((rol) => (
                <tr key={rol._id} className="hover:bg-zinc-50/60 transition-colors text-xs">
                  <AdminTableCell>
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="font-medium text-zinc-900 truncate">{rol.nombre}</span>
                      {rol.descripcion && <span className="text-[10.5px] text-zinc-400 truncate">{rol.descripcion}</span>}
                    </div>
                  </AdminTableCell>
                  <AdminTableCell className="text-zinc-700">{nombreBase(rol.rolBase)}</AdminTableCell>
                  <AdminTableCell className="whitespace-normal">
                    {rol.permisos.length === 0 ? (
                      <span className="text-zinc-400">Sin permisos especiales</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {rol.permisos.map((p) => (
                          <span key={p} className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10.5px] text-zinc-700">
                            {nombrePermiso[p] ?? p}
                          </span>
                        ))}
                      </div>
                    )}
                  </AdminTableCell>
                  <AdminTableCell align="center">
                    <span className="inline-flex items-center gap-1 text-zinc-700">
                      <Users className="h-3 w-3 text-zinc-400" /> {rol.usuarios}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell align="right">
                    {puedeGestionar(rol) ? (
                      <div className="flex justify-end gap-1">
                        <AdminButton variant="ghost" size="icon" title="Editar rol" onClick={() => abrir(rol)} className="h-6 w-6 text-zinc-400 hover:text-zinc-900">
                          <Pencil className="h-3.5 w-3.5" />
                        </AdminButton>
                        <AdminButton
                          variant="ghost"
                          size="icon"
                          title={rol.usuarios ? 'Reasigna a sus usuarios antes de eliminarlo' : 'Eliminar rol'}
                          onClick={() => eliminar(rol)}
                          disabled={pending || rol.usuarios > 0}
                          className="h-6 w-6 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </AdminButton>
                      </div>
                    ) : (
                      <span title="Tiene permisos que tú no tienes" className="inline-flex text-zinc-300">
                        <Lock className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </AdminTableCell>
                </tr>
              ))
            )}
          </tbody>
        </AdminTable>
      </AdminCardWrapper>

      {/* Roles del sistema */}
      <AdminCardWrapper
        padding="sm"
        title="Roles del sistema"
        description="Permisos de quienes no tienen un rol personalizado. No se pueden editar."
        className="border-zinc-200/80 shadow-2xs"
      >
        <div className="grid gap-2.5 md:grid-cols-3">
          {catalogo.rolesBase.map((r) => (
            <div key={r.clave} className="rounded-lg border border-zinc-200 p-3">
              <p className="text-xs font-semibold text-zinc-900">{r.nombre}</p>
              <p className="mt-0.5 text-[10.5px] text-zinc-500">{AYUDA_ROL_BASE[r.clave]}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {r.permisos.length === 0 ? (
                  <span className="text-[10.5px] text-zinc-400">Sin permisos especiales</span>
                ) : (
                  r.permisos.map((p) => (
                    <span key={p} className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10.5px] text-zinc-700">
                      {nombrePermiso[p] ?? p}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </AdminCardWrapper>

      {/* Crear / editar */}
      <Dialog open={abierto} onOpenChange={(o) => !pending && setAbierto(o)}>
        <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editando ? `Editar rol "${editando.nombre}"` : 'Nuevo rol'}</DialogTitle>
            <DialogDescription>Marca solo los permisos que este rol necesita.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminFormGroup label="Nombre">
                <AdminInput
                  value={form.nombre}
                  maxLength={50}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                  placeholder="Ej: Administrador de tienda"
                  disabled={pending}
                />
              </AdminFormGroup>
              <AdminFormGroup label="Rol base">
                <AdminSelect
                  value={form.rolBase}
                  onChange={(e) => setForm((f) => ({ ...f, rolBase: e.target.value as RolBase }))}
                  disabled={pending}
                >
                  {catalogo.rolesBase.map((r) => (
                    <option key={r.clave} value={r.clave}>
                      {r.nombre}
                    </option>
                  ))}
                </AdminSelect>
              </AdminFormGroup>
            </div>
            <p className="-mt-2 text-[11px] text-zinc-500">{AYUDA_ROL_BASE[form.rolBase]}</p>

            <AdminFormGroup label="Descripción (opcional)">
              <AdminInput
                value={form.descripcion ?? ''}
                maxLength={200}
                onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
                placeholder="Ej: Gestiona pedidos e inventario, sin acceso a pagos"
                disabled={pending}
              />
            </AdminFormGroup>

            <div className="space-y-3">
              {grupos.map(([grupo, permisos]) => (
                <div key={grupo}>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">{grupo}</p>
                  <div className="space-y-1.5">
                    {permisos.map((p) => {
                      const ajeno = !misPermisos.includes(p.clave);
                      return (
                        <label
                          key={p.clave}
                          className={cn(
                            'flex items-start gap-2.5 rounded-md border border-zinc-200 p-2.5',
                            ajeno ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-zinc-50'
                          )}
                          title={ajeno ? 'No puedes otorgar un permiso que tú no tienes' : undefined}
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 h-3.5 w-3.5 accent-zinc-900"
                            checked={form.permisos.includes(p.clave)}
                            onChange={() => togglePermiso(p.clave)}
                            disabled={pending || ajeno}
                          />
                          <span>
                            <span className="block text-xs font-medium text-zinc-900">{p.nombre}</span>
                            <span className="block text-[11px] text-zinc-500">{p.descripcion}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <AdminButton variant="outline" onClick={() => setAbierto(false)} disabled={pending}>
              Cancelar
            </AdminButton>
            <AdminButton onClick={guardar} disabled={pending}>
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editando ? 'Guardar cambios' : 'Crear rol'}
            </AdminButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminPageContainer>
  );
}

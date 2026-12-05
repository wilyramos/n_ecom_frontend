// File: frontend/components/admin/users/UserTable.tsx

"use client";

import { useTransition, useState } from "react";
import { User, UserRole } from "@/src/schemas/user.schema";
import { softDeleteUserAction, updateUserRoleAction, adminUpdateUserAction } from "@/actions/users-actions";
import { TipoDocumentoSchema } from "@/src/schemas/user.schema";
import { toast } from "sonner";

import {
  AdminTable,
  AdminTableHead,
  AdminTableHeaderCell,
  AdminTableCell,
  AdminTableEmpty,
} from "@/src/components/admin/layout/admin-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, MoreHorizontal, Shield, User as UserIcon, Briefcase, Pencil, type LucideIcon } from "lucide-react";

interface UserTableProps {
  users: User[];
}

const ROLE_STYLES: Partial<Record<UserRole, { Icon: LucideIcon; className: string }>> = {
  administrador: { Icon: Shield, className: "bg-zinc-900 text-white border-zinc-900" },
  vendedor: { Icon: Briefcase, className: "bg-blue-50 text-blue-700 border-blue-200" },
  colaborador: { Icon: UserIcon, className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

const DEFAULT_ROLE_STYLE = { Icon: UserIcon, className: "bg-white text-zinc-600 border-zinc-200" };

export default function UserTable({ users }: UserTableProps) {
  const [isPending, startTransition] = useTransition();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const handleRoleChange = (userId: string, newRole: string, currentRole: UserRole) => {
    if (newRole === currentRole) return;

    const toastId = toast.loading("Actualizando rol del usuario...");
    startTransition(async () => {
      const formData = new FormData();
      formData.append("rol", newRole);

      const response = await updateUserRoleAction(userId, { success: false }, formData);
      if (response.success) {
        toast.success("Rol actualizado correctamente", { id: toastId });
      } else {
        toast.error(response.error || "No se pudo actualizar el rol", { id: toastId });
      }
    });
  };

  const triggerDeleteDialog = (userId: string) => {
    setDeleteUserId(userId);
    setIsDeleteDialogOpen(true);
  };

  const confirmSoftDelete = () => {
    if (!deleteUserId) return;

    const toastId = toast.loading("Procesando baja del usuario...");
    startTransition(async () => {
      const response = await softDeleteUserAction(deleteUserId, { success: false });
      if (response.success) {
        toast.success("Usuario dado de baja correctamente", { id: toastId });
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(response.error || "Error al procesar la baja", { id: toastId });
      }
      setDeleteUserId(null);
    });
  };

  const triggerEditDialog = (user: User) => {
    setEditingUser(user);
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingUser) return;

    const formData = new FormData(event.currentTarget);
    const toastId = toast.loading("Guardando cambios del usuario...");

    startTransition(async () => {
      // 2. Reemplazar la acción anterior por la nueva, enviando el ID del usuario seleccionado
      const response = await adminUpdateUserAction(editingUser._id, { success: false }, formData);

      if (response.success) {
        toast.success("Datos de usuario actualizados correctamente", { id: toastId });
        setIsEditDialogOpen(false);
        setEditingUser(null);
      } else {
        toast.error(response.error || "Ocurrió un error al actualizar los datos", { id: toastId });
      }
    });
  };

  const getRoleBadge = (role: UserRole) => {
    const { Icon, className } = ROLE_STYLES[role] ?? DEFAULT_ROLE_STYLE;
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold capitalize ${className}`}
      >
        <Icon className="h-3 w-3 shrink-0" />
        {role}
      </span>
    );
  };

  return (
    <>
      <AdminTable className="min-w-[760px]">
        <AdminTableHead>
          <tr>
            <AdminTableHeaderCell width="280px">Usuario / Correo</AdminTableHeaderCell>
            <AdminTableHeaderCell width="180px">Documento</AdminTableHeaderCell>
            <AdminTableHeaderCell width="140px">Teléfono</AdminTableHeaderCell>
            <AdminTableHeaderCell width="140px">Rol</AdminTableHeaderCell>
            <AdminTableHeaderCell width="50px" align="right">Acciones</AdminTableHeaderCell>
          </tr>
        </AdminTableHead>
        <tbody className="divide-y divide-zinc-100 bg-white">
          {users.length === 0 ? (
            <AdminTableEmpty
              title="No se encontraron usuarios"
              description="No hay usuarios activos que coincidan con la búsqueda o los filtros aplicados."
              colSpan={5}
            />
          ) : users.map((user) => (
            <tr
              key={user._id}
              className={`hover:bg-zinc-50/60 transition-colors text-xs ${isPending ? "opacity-50 pointer-events-none" : ""}`}
            >

              <AdminTableCell>
                <div className="flex flex-col min-w-0 pr-2">
                  <span
                    className="font-medium text-zinc-900 truncate"
                    title={`${user.nombre} ${user.apellidos || ""}`}
                  >
                    {user.nombre} {user.apellidos || ""}
                  </span>
                  <span className="text-[10.5px] text-zinc-400 truncate">{user.email}</span>
                </div>
              </AdminTableCell>

              <AdminTableCell>
                {user.tipoDocumento && user.numeroDocumento ? (
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 border border-zinc-200/80">
                      {user.tipoDocumento}
                    </span>
                    <span className="text-[11.5px] text-zinc-700">{user.numeroDocumento}</span>
                  </div>
                ) : (
                  <span className="text-zinc-400 text-[11px]">No registrado</span>
                )}
              </AdminTableCell>

              <AdminTableCell className="text-zinc-700 text-[11.5px]">
                {user.telefono || <span className="text-zinc-400 text-[11px]">—</span>}
              </AdminTableCell>

              <AdminTableCell>{getRoleBadge(user.rol)}</AdminTableCell>

              <AdminTableCell align="right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-md cursor-pointer"
                      disabled={isPending}
                      title="Acciones del usuario"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                      <span className="sr-only">Acciones</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[180px]">

                    <button
                      onClick={() => triggerEditDialog(user)}
                      className="w-full text-left px-2 py-1.5 text-sm rounded-[var(--radius-sm)] hover:bg-background-secondary text-foreground flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar Datos
                    </button>

                    <DropdownMenuSeparator />

                    <div className="text-[10px] font-bold text-muted-foreground px-2 py-1.5 uppercase tracking-wider select-none">
                      Cambiar Rol
                    </div>

                    <DropdownMenuRadioGroup
                      value={user.rol}
                      onValueChange={(value) => handleRoleChange(user._id, value, user.rol)}
                    >
                      <DropdownMenuRadioItem value="cliente" className="text-sm cursor-pointer rounded-[var(--radius-sm)]">
                        Cliente
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="vendedor" className="text-sm cursor-pointer rounded-[var(--radius-sm)]">
                        Vendedor
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="administrador" className="text-sm cursor-pointer rounded-[var(--radius-sm)]">
                        Administrador
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="colaborador" className="text-sm cursor-pointer rounded-[var(--radius-sm)]">
                        Colaborador
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>

                    <DropdownMenuSeparator />

                    <button
                      onClick={() => triggerDeleteDialog(user._id)}
                      className="w-full text-left px-2 py-1.5 text-sm rounded-[var(--radius-sm)] text-destructive hover:bg-background-secondary flex items-center gap-2 font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Dar de baja
                    </button>
                  </DropdownMenuContent>
                </DropdownMenu>
              </AdminTableCell>

            </tr>
          ))}
        </tbody>
      </AdminTable>

      {/* ── MODAL: EDICIÓN DE USUARIO ──────────────────────────────────────── */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Datos de Usuario</DialogTitle>
            <DialogDescription>
              Modifique la información básica del perfil del usuario seleccionado.
            </DialogDescription>
          </DialogHeader>

          {editingUser && (
            <form onSubmit={handleEditSubmit} className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-nombre">Nombre *</Label>
                  <Input
                    id="edit-nombre"
                    name="nombre"
                    defaultValue={editingUser.nombre}
                    required
                    disabled={isPending}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-apellidos">Apellidos</Label>
                  <Input
                    id="edit-apellidos"
                    name="apellidos"
                    defaultValue={editingUser.apellidos || ""}
                    disabled={isPending}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-email">Correo Electrónico (Solo Lectura)</Label>
                <Input
                  id="edit-email"
                  type="email"
                  defaultValue={editingUser.email}
                  disabled
                  className="bg-muted-neutral text-muted-neutral-foreground cursor-not-allowed select-none border-border"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-telefono">Teléfono</Label>
                <Input
                  id="edit-telefono"
                  name="telefono"
                  type="tel"
                  defaultValue={editingUser.telefono || ""}
                  disabled={isPending}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-tipoDocumento">Tipo Documento</Label>
                  <Select name="tipoDocumento" defaultValue={editingUser.tipoDocumento || undefined} disabled={isPending}>
                    <SelectTrigger id="edit-tipoDocumento">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {TipoDocumentoSchema.options.map((tipo) => (
                        <SelectItem key={tipo} value={tipo}>
                          {tipo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-numeroDocumento">Número Documento</Label>
                  <Input
                    id="edit-numeroDocumento"
                    name="numeroDocumento"
                    defaultValue={editingUser.numeroDocumento || ""}
                    disabled={isPending}
                  />
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingUser(null);
                  }}
                  disabled={isPending}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isPending} className="bg-action-cta hover:bg-action-cta-hover text-action-cta-foreground font-bold">
                  {isPending ? "Guardando..." : "Guardar Cambios"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── MODAL: SOFT DELETE ──────────────────────────────────────────────── */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[450px]" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>¿Está absolutamente seguro?</DialogTitle>
            <DialogDescription>
              Esta acción dará de baja al usuario en el sistema de manera lógica. No se eliminarán sus registros históricos o transaccionales, pero el usuario no podrá iniciar sesión de forma activa.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setDeleteUserId(null);
              }}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={confirmSoftDelete}
              disabled={isPending}
              className="bg-destructive hover:bg-destructivered text-destructive-foreground font-bold"
            >
              Confirmar Baja
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
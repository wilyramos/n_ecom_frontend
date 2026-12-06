// File: frontend/components/admin/users/AgregarAlEquipoDialog.tsx
"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, UserPlus } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { AdminButton } from "@/src/components/admin/layout/admin-button";
import { AdminFormGroup, AdminInput, AdminSelect } from "@/src/components/admin/layout/admin-form-group";
import { agregarAlEquipoAction } from "@/actions/users-actions";
import type { UserRole } from "@/src/schemas/user.schema";

interface Props {
    rolesPersonalizados: { _id: string; nombre: string; rolBase: string }[];
}

/** Da acceso al panel a una cuenta ya registrada en la tienda (no se crean contraseñas aquí) */
export default function AgregarAlEquipoDialog({ rolesPersonalizados }: Props) {
    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState("");
    const [acceso, setAcceso] = useState("base:vendedor");
    const [pending, startTransition] = useTransition();

    const enviar = () => {
        const [tipo, dato] = acceso.split(":");
        const personalizado = tipo === "custom" ? rolesPersonalizados.find((r) => r._id === dato) : undefined;
        const datos = personalizado
            ? { rol: personalizado.rolBase as UserRole, rolPersonalizado: personalizado._id }
            : { rol: dato as UserRole, rolPersonalizado: null };

        startTransition(async () => {
            const res = await agregarAlEquipoAction(email, datos);
            if (res.success) {
                toast.success("Se agregó al equipo");
                setOpen(false);
                setEmail("");
            } else {
                toast.error(res.error || "No se pudo agregar al equipo");
            }
        });
    };

    return (
        <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
            <DialogTrigger asChild>
                <AdminButton size="sm" icon={UserPlus}>
                    Agregar al equipo
                </AdminButton>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                    <DialogTitle>Agregar al equipo</DialogTitle>
                    <DialogDescription>
                        La persona debe tener una cuenta registrada en la tienda. Ingresa su correo y elige su rol.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                    <AdminFormGroup label="Correo de la cuenta">
                        <AdminInput
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="persona@correo.com"
                            disabled={pending}
                            autoFocus
                        />
                    </AdminFormGroup>
                    <AdminFormGroup label="Rol">
                        <AdminSelect value={acceso} onChange={(e) => setAcceso(e.target.value)} disabled={pending}>
                            <optgroup label="Roles del sistema">
                                <option value="base:administrador">Administrador</option>
                                <option value="base:vendedor">Vendedor</option>
                                <option value="base:colaborador">Colaborador</option>
                            </optgroup>
                            {rolesPersonalizados.length > 0 && (
                                <optgroup label="Roles personalizados">
                                    {rolesPersonalizados.map((r) => (
                                        <option key={r._id} value={`custom:${r._id}`}>
                                            {r.nombre}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                        </AdminSelect>
                    </AdminFormGroup>
                </div>
                <DialogFooter>
                    <AdminButton variant="outline" onClick={() => setOpen(false)} disabled={pending}>
                        Cancelar
                    </AdminButton>
                    <AdminButton onClick={enviar} disabled={pending || !email.trim()}>
                        {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Agregar
                    </AdminButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

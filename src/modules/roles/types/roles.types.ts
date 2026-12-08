// File: frontend/src/modules/roles/types/roles.types.ts
// Reflejo de backend/src/modules/roles (roles.permisos.ts y roles.interfaces.ts)

export type Permiso =
  | 'configuracion.pagos'
  | 'roles.gestionar'
  | 'usuarios.gestionar'
  | 'clientes.ver'
  | 'clientes.exportar'
  | 'productos.exportar'
  | 'productos.importar'
  | 'pedidos.exportar'
  | 'pedidos.devoluciones'
  | 'inventario.ver'
  | 'inventario.ajustar'
  | 'correos.gestionar'
  | 'resenas.gestionar';

export type RolBase = 'administrador' | 'vendedor' | 'colaborador';

export interface PermisoCatalogo {
  clave: Permiso;
  grupo: string;
  nombre: string;
  descripcion: string;
}

export interface CatalogoPermisos {
  permisos: PermisoCatalogo[];
  rolesBase: { clave: RolBase; nombre: string; permisos: Permiso[] }[];
}

export interface RolPersonalizado {
  _id: string;
  nombre: string;
  descripcion: string;
  rolBase: RolBase;
  permisos: Permiso[];
  usuarios: number;
  createdAt: string;
  updatedAt: string;
}

export interface RolInput {
  nombre: string;
  descripcion?: string;
  rolBase: RolBase;
  permisos: Permiso[];
}

// File: frontend/src/modules/roles/components/PermisosProvider.tsx
'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Permiso } from '../types/roles.types';

const PermisosContext = createContext<Permiso[]>([]);

/** Permisos del usuario del panel (los carga app/admin/layout.tsx) */
export function PermisosProvider({ permisos, children }: { permisos: Permiso[]; children: ReactNode }) {
  return <PermisosContext.Provider value={permisos}>{children}</PermisosContext.Provider>;
}

export const usePermisos = () => useContext(PermisosContext);

/** true si el usuario tiene el permiso */
export const useTienePermiso = (permiso: Permiso) => usePermisos().includes(permiso);

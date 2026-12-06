// File: frontend/src/modules/transferencia/exportar.ts

import type { RecursoExportacion } from './types/transferencia.types';

/** Descarga un CSV del panel (el proxy reenvía el token y el backend valida el permiso) */
export function descargarCsv(recurso: RecursoExportacion, filtros: Record<string, string | number | boolean | undefined | null> = {}) {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== false && v !== 'all') params.set(k, String(v));
  });
  const query = params.toString();
  window.location.href = `/api/admin/exportar/${recurso}${query ? `?${query}` : ''}`;
}

// File: frontend/src/components/pagos/PagosConfigContext.tsx
"use client";

import { createContext, useContext, type ReactNode } from "react";

export type PagosConfigValue = {
  /** Recargo de Mercado Pago (%) del admin. Se usa para simular cuotas sin mostrar el porcentaje */
  mpRecargoPorcentaje: number;
  /** true si Mercado Pago está habilitado y con credenciales */
  mercadopagoDisponible: boolean;
  /** true si Powerpay está habilitado en el admin y con credenciales */
  powerpayDisponible: boolean;
  /** true si el pago en efectivo/transferencia está habilitado en el admin */
  efectivoDisponible: boolean;
};

const PagosConfigContext = createContext<PagosConfigValue>({
  mpRecargoPorcentaje: 0,
  mercadopagoDisponible: false,
  powerpayDisponible: true,
  efectivoDisponible: true,
});

export function PagosConfigProvider({
  value,
  children,
}: {
  value: PagosConfigValue;
  children: ReactNode;
}) {
  return <PagosConfigContext.Provider value={value}>{children}</PagosConfigContext.Provider>;
}

export const usePagosConfig = () => useContext(PagosConfigContext);

// File: frontend/src/components/pagos/PagosConfigContext.tsx
"use client";

import { createContext, useContext, type ReactNode } from "react";
import { LOGOS_PAGO_POR_DEFECTO, type LogoPago } from "@/src/modules/configuracion/types/configuracion.types";

export type PagosConfigValue = {
  /** Recargo de Mercado Pago (%) del admin. Se usa para simular cuotas sin mostrar el porcentaje */
  mpRecargoPorcentaje: number;
  /** true si Mercado Pago está habilitado y con credenciales */
  mercadopagoDisponible: boolean;
  /** true si Powerpay está habilitado en el admin y con credenciales */
  powerpayDisponible: boolean;
  /** true si el pago en efectivo/transferencia está habilitado en el admin */
  efectivoDisponible: boolean;
  /** Logos de medios de pago activos, en orden (configurados en el admin) */
  logosPago: LogoPago[];
};

const PagosConfigContext = createContext<PagosConfigValue>({
  mpRecargoPorcentaje: 0,
  mercadopagoDisponible: false,
  powerpayDisponible: true,
  efectivoDisponible: true,
  logosPago: LOGOS_PAGO_POR_DEFECTO,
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

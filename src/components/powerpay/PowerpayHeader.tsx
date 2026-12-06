//File: frontend/src/components/powerpay/PowerpayHeader.tsx

'use client';

import React from "react";
import { usePagosConfig } from "@/src/components/pagos/PagosConfigContext";

export default function PowerpayHeader() {
    // Si Powerpay se desactiva en el admin (Métodos de pago), no se promociona
    const { powerpayDisponible } = usePagosConfig();
    const clientId = process.env.NEXT_PUBLIC_POWERPAY_CLIENT_ID;
    if (!clientId || !powerpayDisponible) return null;
    return <mo-header mo-client-id={clientId}></mo-header>;
}

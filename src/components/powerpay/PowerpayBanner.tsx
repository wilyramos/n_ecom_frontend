//File: frontend/src/components/powerpay/PowerpayBanner.tsx

'use client';

import { usePagosConfig } from '@/src/components/pagos/PagosConfigContext';

export default function PowerpayBanner() {
    // Si Powerpay se desactiva en el admin (Métodos de pago), no se promociona
    const { powerpayDisponible } = usePagosConfig();
    const clientId = process.env.NEXT_PUBLIC_POWERPAY_CLIENT_ID;
    if (!clientId || !powerpayDisponible) return null;
    return <mo-banner mo-client-id={clientId}></mo-banner>;
}

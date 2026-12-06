// File: frontend/app/(shop)/checkout-v2/page.tsx
import React from 'react';
import { getSession } from '@/src/auth/dal';
import CheckoutClient from '@/src/modules/checkout/components/CheckoutClient';
import { obtenerConfiguracionPagos } from '@/src/modules/configuracion/services/configuracion.service';

export default async function CheckoutPage() {
  const session = await getSession();
  const configPagos = await obtenerConfiguracionPagos();

  const initialData = session?.isAuth ? {
    nombre: session.user?.nombre || '',
    apellidos: session.user?.apellidos || '',
    email: session.user?.email || '',
    telefono: session.user?.telefono || '',
  } : null;

  return (
    <CheckoutClient
      initialCustomerData={initialData}
      isAuth={!!session?.isAuth}
      token={session?.token}
      mpRecargoPorcentaje={configPagos.mpRecargoPorcentaje}
      mercadopagoDisponible={configPagos.mercadopagoDisponible}
      metodosPago={configPagos.metodos}
    />
  );
}

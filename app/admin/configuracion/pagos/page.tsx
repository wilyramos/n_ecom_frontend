// File: frontend/app/admin/configuracion/pagos/page.tsx

import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { obtenerConfiguracionPagos } from '@/src/modules/configuracion/services/configuracion.service';
import MercadoPagoConfigForm from '@/src/modules/configuracion/components/MercadoPagoConfigForm';

export default async function ConfiguracionPagosPage() {
  const configuracion = await obtenerConfiguracionPagos();

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminCardWrapper padding="default" className="border-zinc-200/80 shadow-2xs">
        <h2 className="text-sm font-semibold text-zinc-900 mb-4">Mercado Pago</h2>
        <MercadoPagoConfigForm valorInicial={configuracion} />
      </AdminCardWrapper>
    </AdminPageContainer>
  );
}

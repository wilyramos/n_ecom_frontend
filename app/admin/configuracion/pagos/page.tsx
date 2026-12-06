// File: frontend/app/admin/configuracion/pagos/page.tsx

import { CreditCard } from 'lucide-react';
import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import { obtenerConfiguracionPagos } from '@/src/modules/configuracion/services/configuracion.service';
import MetodosPagoConfig from '@/src/modules/configuracion/components/MetodosPagoConfig';
import MercadoPagoConfigForm from '@/src/modules/configuracion/components/MercadoPagoConfigForm';
import LogosPagoConfig from '@/src/modules/configuracion/components/LogosPagoConfig';
import { getMisPermisos } from '@/src/modules/roles/services/roles.service';
import SinPermiso from '@/src/modules/roles/components/SinPermiso';

export const metadata = { title: 'Métodos de pago - Panel de Administración' };

export default async function ConfiguracionPagosPage() {
  if (!(await getMisPermisos()).includes('configuracion.pagos')) return <SinPermiso seccion="la configuración de pagos" />;
  const configuracion = await obtenerConfiguracionPagos();

  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-900">Métodos de pago</span>
          </div>
        }
      >
        {null}
      </AdminActionBar>

      <AdminCardWrapper
        padding="default"
        title="Logos de medios de pago"
        description="Los logos que se muestran en el pie de página y en la ficha de cada producto (Cuotéalo, bancos, tarjetas, billeteras). Puedes subir nuevos, ordenarlos u ocultarlos."
        className="border-zinc-200/80 shadow-2xs"
      >
        <LogosPagoConfig
          key={JSON.stringify(configuracion.logos)}
          logosIniciales={configuracion.logos}
          porDefecto={configuracion.logosPorDefecto}
        />
      </AdminCardWrapper>

      <AdminCardWrapper
        padding="default"
        title="Métodos del checkout"
        description="Activa, ordena y renombra los métodos que ven los clientes. Los cambios se aplican de inmediato en el checkout y en las fichas de producto."
        className="border-zinc-200/80 shadow-2xs"
      >
        {/* key: al guardar, el componente se reinicia con los datos frescos del servidor */}
        <MetodosPagoConfig key={JSON.stringify(configuracion.metodos)} metodosIniciales={configuracion.metodos} />
      </AdminCardWrapper>

      <AdminCardWrapper padding="default" title="Mercado Pago" className="border-zinc-200/80 shadow-2xs">
        <MercadoPagoConfigForm valorInicial={configuracion} />
      </AdminCardWrapper>
    </AdminPageContainer>
  );
}

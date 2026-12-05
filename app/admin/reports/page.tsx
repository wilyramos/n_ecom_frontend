// File: frontend/app/admin/reports/page.tsx
import React from 'react';
import { redirect } from 'next/navigation';
import { verifySession } from '@/src/auth/dal';
import { getAdminReportesStats, getAdminReportesAvanzados } from '@/src/modules/reports/services/reports.service';
import { DollarSign, CheckCircle2, Truck, Package } from 'lucide-react';
import { AdminStatsRow } from '@/src/components/admin/layout/admin-stats-row';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import SalesLineChart from '@/components/admin/reports/SalesLineChart';

interface ReportsPageProps {
  searchParams: Promise<{
    dateFrom?: string;
    dateTo?: string;
  }>;
}

export default async function ReportsOverviewPage({ searchParams }: ReportsPageProps) {
  const session = await verifySession();
  if (!session?.token) redirect('/auth/login');

  const query = await searchParams;
  const filters = {
    dateFrom: query.dateFrom || '',
    dateTo: query.dateTo || '',
    groupBy: 'daily' as const
  };

  // Carga paralela de KPIs básicos y data para gráficas
  const [stats, advancedData] = await Promise.all([
    getAdminReportesStats(session.token, filters),
    getAdminReportesAvanzados(session.token, filters)
  ]);

  const defaultStats = {
    totalRecaudado: 0, totalApprovedOrders: 0, pendientesCount: 0,
    enProcesoCount: 0, enviadosCount: 0, entregadosCount: 0, canceladosCount: 0,
  };
  const currentStats = stats || defaultStats;

  return (
    <div className="space-y-2.5">
      {/* 1. KPIs (mismo componente y mismos datos que /admin/pedidos) */}
      <AdminStatsRow
        stats={[
          {
            label: 'Ingresos totales',
            value: `S/ ${currentStats.totalRecaudado.toLocaleString('es-PE', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`,
            icon: DollarSign,
            iconColor: 'emerald',
            hint: 'Pagadas',
          },
          {
            label: 'Órdenes aprobadas',
            value: currentStats.totalApprovedOrders,
            icon: CheckCircle2,
            iconColor: 'indigo',
          },
          {
            label: 'En preparación',
            value: currentStats.enProcesoCount,
            icon: Package,
            iconColor: 'blue',
          },
          {
            label: 'Envíos en ruta',
            value: currentStats.enviadosCount,
            icon: Truck,
            iconColor: 'amber',
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
        {/* 2. Gráfica principal de ventas */}
        <AdminCardWrapper
          padding="sm"
          title="Rendimiento de ventas"
          description="Evolución de ingresos en el rango seleccionado"
          className="lg:col-span-2 border-zinc-200/80 shadow-2xs"
        >
          <SalesLineChart data={advancedData?.ventasEnElTiempo || []} />
        </AdminCardWrapper>

        {/* 3. Top productos */}
        <AdminCardWrapper
          padding="sm"
          title="Top 5 productos"
          description="Por ingresos generados"
          className="border-zinc-200/80 shadow-2xs"
        >
          <div className="space-y-3">
            {advancedData?.productosMasVendidos && advancedData.productosMasVendidos.length > 0 ? (
              advancedData.productosMasVendidos.slice(0, 5).map((prod, index) => (
                <div key={prod.productoId} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[11px] font-semibold text-zinc-400 w-4 text-center">{index + 1}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-900 truncate" title={prod.nombre}>
                        {prod.nombre}
                      </p>
                      <p className="text-[10.5px] text-zinc-400">{prod.cantidadVendida} unid. vendidas</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-zinc-950 shrink-0">
                    S/ {prod.ingresosGenerados.toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-zinc-400 text-center py-6">No hay ventas registradas</p>
            )}
          </div>
        </AdminCardWrapper>
      </div>
    </div>
  );
}
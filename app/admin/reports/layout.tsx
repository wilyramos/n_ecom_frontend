// File: frontend/app/admin/reports/layout.tsx
import React from 'react';
import { BarChart3 } from 'lucide-react';
import { AdminPageContainer } from '@/src/components/admin/layout/admin-page-container';
import { AdminActionBar } from '@/src/components/admin/layout/admin-action-bar';
import { AdminCardWrapper } from '@/src/components/admin/layout/admin-card-wrapper';
import ReportsNavTabs from '@/components/admin/reports/ReportsNavTabs';
import GlobalDateRangePicker from '@/components/admin/reports/GlobalDateRangePicker';

export default function ReportsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
      <AdminActionBar
        leftContent={
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-900">Análisis y Reportes</span>
          </div>
        }
      >
        {null}
      </AdminActionBar>

      {/* Menú de pestañas */}
      <AdminCardWrapper padding="none" className="border-zinc-200/80 shadow-2xs">
        <ReportsNavTabs />
      </AdminCardWrapper>

      {/* Filtro de fechas persistente entre pestañas */}
      <GlobalDateRangePicker />

      {/* Contenido dinámico (page.tsx, sales/page.tsx, etc.) */}
      {children}
    </AdminPageContainer>
  );
}

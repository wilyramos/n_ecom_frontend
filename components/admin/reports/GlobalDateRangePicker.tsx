// File: frontend/components/admin/reports/GlobalDateRangePicker.tsx
'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar, ChevronDown } from 'lucide-react';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminFilterBar } from '@/src/components/admin/layout/admin-filter-bar';
import { AdminFilterDrawer } from '@/src/components/admin/layout/admin-filter-drawer';
import { AdminFormGroup, AdminInput } from '@/src/components/admin/layout/admin-form-group';
import { format, subDays, startOfMonth, endOfMonth, startOfYear } from 'date-fns';

const PRESETS = [
  { label: 'Hoy', days: 0 },
  { label: 'Últimos 7 días', days: 7 },
  { label: 'Últimos 30 días', days: 30 },
  { label: 'Este mes', days: 0, isMonth: true },
  { label: 'Este año', days: 0, isYear: true },
] as const;

export default function GlobalDateRangePicker() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);

  const initialFrom = searchParams.get('dateFrom') || '';
  const initialTo = searchParams.get('dateTo') || '';

  const [dateFrom, setDateFrom] = useState(initialFrom);
  const [dateTo, setDateTo] = useState(initialTo);

  const applyFilters = (from: string, to: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (from) params.set('dateFrom', from);
    else params.delete('dateFrom');

    if (to) params.set('dateTo', to);
    else params.delete('dateTo');

    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
    setIsOpen(false);
  };

  const setPreset = (days: number, isMonth = false, isYear = false) => {
    const today = new Date();
    let from = new Date();
    let to = today;

    if (isMonth) {
      from = startOfMonth(today);
      to = endOfMonth(today);
    } else if (isYear) {
      from = startOfYear(today);
    } else {
      from = subDays(today, days);
    }

    const fromStr = format(from, 'yyyy-MM-dd');
    const toStr = format(to, 'yyyy-MM-dd');

    setDateFrom(fromStr);
    setDateTo(toStr);
    applyFilters(fromStr, toStr);
  };

  const openDrawer = () => {
    // Sincroniza el formulario con el rango vigente de la URL
    setDateFrom(initialFrom);
    setDateTo(initialTo);
    setIsOpen(true);
  };

  const label = initialFrom && initialTo
    ? `${initialFrom} - ${initialTo}`
    : initialFrom ? `Desde ${initialFrom}`
    : initialTo ? `Hasta ${initialTo}`
    : 'Rango de fechas: Todo';

  const activeFilterCount = initialFrom || initialTo ? 1 : 0;

  return (
    <>
      <AdminFilterBar
        activeCount={activeFilterCount}
        onReset={activeFilterCount > 0 ? () => applyFilters('', '') : undefined}
        onRefresh={() => startTransition(() => router.refresh())}
        filters={
          <button
            type="button"
            onClick={openDrawer}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 border border-zinc-200 rounded-lg text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            {label}
            <ChevronDown className="h-3 w-3 text-zinc-400" />
          </button>
        }
      />

      <AdminFilterDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Rango de fechas"
        description="Selecciona un rango para visualizar las métricas."
        onApply={() => applyFilters(dateFrom, dateTo)}
        onReset={() => {
          setDateFrom('');
          setDateTo('');
        }}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => (
              <AdminButton
                key={preset.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setPreset(
                    preset.days,
                    'isMonth' in preset && preset.isMonth,
                    'isYear' in preset && preset.isYear
                  )
                }
                className="justify-start"
              >
                {preset.label}
              </AdminButton>
            ))}
          </div>

          <div className="space-y-3 pt-4 border-t border-zinc-100">
            <AdminFormGroup label="Fecha inicial">
              <AdminInput
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </AdminFormGroup>
            <AdminFormGroup label="Fecha final">
              <AdminInput
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </AdminFormGroup>
          </div>
        </div>
      </AdminFilterDrawer>
    </>
  );
}

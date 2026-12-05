// File: frontend/src/modules/inventario/components/InventarioTabs.tsx

import Link from 'next/link';
import { cn } from '@/lib/utils';

const TABS = [
  { key: 'stock', label: 'Stock', href: '/admin/inventario' },
  { key: 'movimientos', label: 'Movimientos', href: '/admin/inventario/movimientos' },
] as const;

/** Navegación entre las dos vistas del módulo de inventario */
export default function InventarioTabs({ activo }: { activo: (typeof TABS)[number]['key'] }) {
  return (
    <nav className="flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-white p-0.5">
      {TABS.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          className={cn(
            'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
            activo === t.key ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

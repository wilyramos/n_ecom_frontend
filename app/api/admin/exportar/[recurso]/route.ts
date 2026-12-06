// File: frontend/app/api/admin/exportar/[recurso]/route.ts
// Proxy de descargas CSV del panel: reenvía el token de la cookie al backend,
// que valida el permiso de cada exportación.

import { NextRequest, NextResponse } from 'next/server';
import getToken from '@/src/auth/token';

/** Recurso → ruta del backend y filtros permitidos */
const RECURSOS: Record<string, { ruta: string; filtros: string[] }> = {
  productos: { ruta: '/products/v2/exportar', filtros: [] },
  inventario: {
    ruta: '/inventario/stock/exportar',
    filtros: ['search', 'categoria', 'estado', 'umbral', 'orden', 'inactivos'],
  },
  kardex: {
    ruta: '/inventario/movimientos/exportar',
    filtros: ['search', 'tipo', 'productoId', 'varianteId', 'dateFrom', 'dateTo'],
  },
  pedidos: {
    ruta: '/pedidos/exportar',
    filtros: ['status', 'paymentStatus', 'paymentProvider', 'deliveryMethod', 'cupon', 'dateFrom', 'dateTo', 'search'],
  },
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ recurso: string }> }) {
  const { recurso } = await params;
  const config = RECURSOS[recurso];
  if (!config) return new NextResponse('Recurso no válido', { status: 404 });

  const token = await getToken();
  if (!token) return new NextResponse('No autorizado', { status: 401 });

  const entrada = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  config.filtros.forEach((k) => {
    const v = entrada.get(k);
    if (v && v !== 'all') query.set(k, v);
  });

  try {
    const res = await fetch(`${process.env.API_URL}${config.ruta}?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) {
      const mensaje = res.status === 403 ? 'No tienes permiso para exportar esta información' : 'No se pudo exportar';
      return new NextResponse(mensaje, { status: res.status });
    }
    return new NextResponse(await res.arrayBuffer(), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': res.headers.get('Content-Disposition') ?? `attachment; filename="${recurso}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error(`[exportar/${recurso}] Error:`, error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}

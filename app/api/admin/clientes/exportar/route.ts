// File: frontend/app/api/admin/clientes/exportar/route.ts
// Proxy de descarga: reenvía el token de la cookie al backend (que exige rol administrador)

import { NextRequest, NextResponse } from 'next/server';
import getToken from '@/src/auth/token';

const PERMITIDOS = ['search', 'tipo', 'segmento', 'orden'];

export async function GET(request: NextRequest) {
  const token = await getToken();
  if (!token) return new NextResponse('No autorizado', { status: 401 });

  // Solo se reenvían los filtros conocidos
  const entrada = new URL(request.url).searchParams;
  const params = new URLSearchParams();
  PERMITIDOS.forEach((k) => {
    const v = entrada.get(k);
    if (v) params.set(k, v);
  });

  try {
    const res = await fetch(`${process.env.API_URL}/clientes/exportar?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const mensaje = res.status === 403 ? 'Solo un administrador puede exportar clientes' : 'No se pudo exportar';
      return new NextResponse(mensaje, { status: res.status });
    }

    return new NextResponse(await res.arrayBuffer(), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': res.headers.get('Content-Disposition') ?? 'attachment; filename="clientes.csv"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('[clientes/exportar] Error:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}

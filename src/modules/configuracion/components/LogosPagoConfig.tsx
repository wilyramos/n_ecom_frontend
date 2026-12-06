// File: frontend/src/modules/configuracion/components/LogosPagoConfig.tsx

'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Loader2, Plus, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { AdminButton } from '@/src/components/admin/layout/admin-button';
import { AdminFormGroup, AdminInput } from '@/src/components/admin/layout/admin-form-group';
import { MediaPickerField } from '@/src/modules/media';
import { cn } from '@/lib/utils';
import { actualizarConfiguracionPagosAction } from '../actions/configuracion.actions';
import { LOGOS_PAGO_POR_DEFECTO, type LogoPago } from '../types/configuracion.types';

const MAX_LOGOS = 20;

/** Vista previa con el mismo tamaño que se ve en la tienda */
function Logo({ imagen, nombre, className }: { imagen: string; nombre: string; className?: string }) {
  return (
    <div className={cn('relative h-8 w-12 shrink-0', className)}>
      <Image src={imagen} alt={nombre} fill sizes="48px" className="object-contain" unoptimized />
    </div>
  );
}

export default function LogosPagoConfig({
  logosIniciales,
  porDefecto,
}: {
  logosIniciales: LogoPago[];
  porDefecto: boolean;
}) {
  const router = useRouter();
  const [logos, setLogos] = useState<LogoPago[]>(logosIniciales);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaImagen, setNuevaImagen] = useState<string[]>([]);
  const [guardando, startGuardar] = useTransition();

  const hayCambios = JSON.stringify(logos) !== JSON.stringify(logosIniciales);
  const activos = logos.filter((l) => l.activo);

  const cambiar = (i: number, cambios: Partial<LogoPago>) =>
    setLogos((prev) => prev.map((l, j) => (j === i ? { ...l, ...cambios } : l)));

  const mover = (i: number, direccion: -1 | 1) =>
    setLogos((prev) => {
      const destino = i + direccion;
      if (destino < 0 || destino >= prev.length) return prev;
      const copia = [...prev];
      [copia[i], copia[destino]] = [copia[destino], copia[i]];
      return copia;
    });

  const agregar = () => {
    if (!nuevaImagen[0]) return toast.error('Selecciona o sube la imagen del logo.');
    if (nuevoNombre.trim().length < 2) return toast.error('Escribe el nombre del medio de pago (ej. Yape).');
    if (logos.length >= MAX_LOGOS) return toast.error(`Máximo ${MAX_LOGOS} logos.`);
    setLogos((prev) => [...prev, { nombre: nuevoNombre.trim(), imagen: nuevaImagen[0], activo: true }]);
    setNuevoNombre('');
    setNuevaImagen([]);
  };

  const guardar = (lista: LogoPago[], mensaje: string) => {
    const invalido = lista.find((l) => l.nombre.trim().length < 2);
    if (invalido) return toast.error('Cada logo debe tener un nombre de al menos 2 caracteres.');

    startGuardar(async () => {
      const res = await actualizarConfiguracionPagosAction({
        logos: lista.map((l) => ({ ...l, nombre: l.nombre.trim() })),
      });
      if (res.success) {
        toast.success(mensaje);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* Vista previa tal como se ve en la tienda */}
      <div className="rounded-lg border border-zinc-200 bg-zinc-50/60 p-3">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          Vista previa en la tienda ({activos.length} visibles)
        </p>
        {activos.length === 0 ? (
          <p className="text-xs text-zinc-500">No se mostrará ningún logo.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2 md:gap-4">
            {activos.map((l, i) => (
              <Logo key={`${l.imagen}-${i}`} imagen={l.imagen} nombre={l.nombre} />
            ))}
          </div>
        )}
      </div>

      {/* Lista editable */}
      {logos.length === 0 ? (
        <p className="text-xs text-zinc-500">No hay logos. Agrega uno abajo.</p>
      ) : (
        <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
          {logos.map((l, i) => (
            <li key={`${l.imagen}-${i}`} className={cn('flex items-center gap-3 p-2.5', !l.activo && 'bg-zinc-50/70')}>
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => mover(i, -1)}
                  disabled={i === 0 || guardando}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                  title="Subir"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => mover(i, 1)}
                  disabled={i === logos.length - 1 || guardando}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                  title="Bajar"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>

              <Logo imagen={l.imagen} nombre={l.nombre} className={cn('rounded border border-zinc-200 bg-white', !l.activo && 'opacity-40')} />

              <AdminInput
                value={l.nombre}
                maxLength={60}
                onChange={(e) => cambiar(i, { nombre: e.target.value })}
                disabled={guardando}
                aria-label="Nombre del medio de pago"
                className="max-w-xs"
              />

              <div className="ml-auto flex items-center gap-2">
                <Switch
                  checked={l.activo}
                  onCheckedChange={(activo) => cambiar(i, { activo })}
                  disabled={guardando}
                  aria-label={`Mostrar ${l.nombre}`}
                />
                <button
                  type="button"
                  onClick={() => setLogos((prev) => prev.filter((_, j) => j !== i))}
                  disabled={guardando}
                  className="rounded-md p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  title="Quitar logo"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Agregar logo */}
      <div className="space-y-3 rounded-lg border border-dashed border-zinc-300 p-3">
        <p className="text-xs font-semibold text-zinc-900">Agregar logo</p>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] items-start">
          <AdminFormGroup label="Nombre del medio de pago">
            <AdminInput
              value={nuevoNombre}
              maxLength={60}
              onChange={(e) => setNuevoNombre(e.target.value)}
              placeholder="Ej: Yape, Plin, Visa"
              disabled={guardando}
            />
          </AdminFormGroup>
          <MediaPickerField
            name="logoPago"
            kind="image"
            folder="general"
            max={1}
            value={nuevaImagen}
            onChange={setNuevaImagen}
            label="Imagen del logo"
            helpText="PNG o WebP con fondo transparente"
            emptyText="Sin imagen"
          />
        </div>
        <AdminButton variant="outline" size="sm" icon={Plus} onClick={agregar} disabled={guardando || logos.length >= MAX_LOGOS}>
          Agregar a la lista
        </AdminButton>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <AdminButton
          variant="ghost"
          size="sm"
          icon={Undo2}
          onClick={() => {
            if (confirm('¿Restaurar los logos originales de la tienda? Se reemplazará la lista actual.')) {
              setLogos(LOGOS_PAGO_POR_DEFECTO);
              guardar(LOGOS_PAGO_POR_DEFECTO, 'Logos restaurados');
            }
          }}
          disabled={guardando || porDefecto}
          title={porDefecto ? 'Ya se están usando los logos originales' : undefined}
        >
          Restaurar originales
        </AdminButton>
        <div className="flex items-center gap-2">
          <AdminButton
            variant="outline"
            size="sm"
            icon={RotateCcw}
            onClick={() => setLogos(logosIniciales)}
            disabled={!hayCambios || guardando}
          >
            Descartar
          </AdminButton>
          <AdminButton size="sm" onClick={() => guardar(logos, 'Logos de medios de pago actualizados')} disabled={!hayCambios || guardando}>
            {guardando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Guardar cambios
          </AdminButton>
        </div>
      </div>
    </div>
  );
}

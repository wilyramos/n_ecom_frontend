//File: frontend/src/modules/checkout/components/payment-methods/PaymentSelector.tsx

'use client';

import Image from 'next/image';
import { useFormContext, Controller } from 'react-hook-form';
import { CheckoutFormData } from '../../schemas/checkout.schema';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { Banknote } from 'lucide-react';
import type { ClaveMetodoPago, MetodoPago } from '@/src/modules/configuracion/types/configuracion.types';

type PaymentSelectorProps = {
  /** Métodos a mostrar, ya filtrados y ordenados (configurados en el panel admin) */
  metodos: MetodoPago[];
};

function LogoTarjeta({ src, alt, width = 24 }: { src: string; alt: string; width?: number }) {
  return (
    <div className="h-5 w-8 relative flex items-center justify-center bg-white border border-neutral-200 rounded px-1">
      <Image src={src} alt={alt} width={width} height={18} className="object-contain" />
    </div>
  );
}

/** Logos de cada método (son parte del diseño, no se configuran desde el admin) */
function Logos({ clave }: { clave: ClaveMetodoPago }) {
  switch (clave) {
    case 'culqi':
      return (
        <div className="flex items-center gap-1.5">
          <LogoTarjeta src="/payments/visa.png" alt="Visa" width={28} />
          <LogoTarjeta src="/payments/mastercard.png" alt="Mastercard" />
          <LogoTarjeta src="/payments/amex.png" alt="American Express" />
          <LogoTarjeta src="/payments/diners.png" alt="Diners Club" />
          <LogoTarjeta src="/payments/yape.png" alt="Yape" />
        </div>
      );
    case 'powerpay':
      return (
        <div className="h-5 w-14 relative flex items-center justify-center">
          <Image src="/payments/powerpay.svg" alt="Powerpay" width={52} height={16} className="object-contain" />
        </div>
      );
    case 'mercadopago':
      return (
        <div className="flex items-center gap-1.5">
          <LogoTarjeta src="/payments/visa.png" alt="Visa" width={28} />
          <LogoTarjeta src="/payments/mastercard.png" alt="Mastercard" />
        </div>
      );
    case 'efectivo':
      return <Banknote className="w-4 h-4 text-neutral-500" />;
    default:
      return null;
  }
}

export default function PaymentSelector({ metodos }: PaymentSelectorProps) {
  const { control } = useFormContext<CheckoutFormData>();

  return (
    <section>
      <div className="mb-2.5">
        <h2 className="text-sm font-semibold text-neutral-900">
          Método de pago
        </h2>
      </div>

      {metodos.length === 0 ? (
        <p className="rounded-md border border-neutral-300 bg-white p-3.5 text-xs text-neutral-600">
          En este momento no hay métodos de pago disponibles para tu pedido. Escríbenos por WhatsApp y te ayudamos a completar tu compra.
        </p>
      ) : (
        <Controller
          control={control}
          name="payment.provider"
          render={({ field }) => (
            <RadioGroup
              onValueChange={field.onChange}
              value={field.value}
              className="flex flex-col bg-white border border-neutral-300 rounded-md overflow-hidden divide-y divide-neutral-200"
            >
              {metodos.map((metodo) => {
                const seleccionado = field.value === metodo.clave;
                return (
                  <label
                    key={metodo.clave}
                    className={cn(
                      "flex items-center justify-between gap-3 p-3.5 cursor-pointer transition-colors",
                      seleccionado ? "bg-neutral-50/60" : "hover:bg-neutral-50/30"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <RadioGroupItem value={metodo.clave} id={metodo.clave} className="sr-only" />
                      <div
                        className={cn(
                          "w-4 h-4 shrink-0 rounded-full border flex items-center justify-center transition-colors",
                          seleccionado ? "border-neutral-900 bg-neutral-900" : "border-neutral-300 bg-white"
                        )}
                      >
                        {seleccionado && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-medium text-neutral-900">{metodo.nombre}</span>
                        {metodo.descripcion && (
                          <span className="text-[10px] font-normal text-neutral-500">{metodo.descripcion}</span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      <Logos clave={metodo.clave} />
                    </div>
                  </label>
                );
              })}
            </RadioGroup>
          )}
        />
      )}
    </section>
  );
}

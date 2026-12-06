// File: frontend/components/home/PaymentMethods.tsx
"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { usePagosConfig } from "@/src/components/pagos/PagosConfigContext";

type Props = {
    size?: "sm" | "md";
    className?: string;
};

/** Fila de logos de medios de pago. Se configuran en Admin → Métodos de pago → Logos. */
export default function PaymentMethods({ size = "md", className }: Props) {
    const { logosPago } = usePagosConfig();

    if (logosPago.length === 0) return null;

    const isSmall = size === "sm";

    return (
        <div className={cn("flex items-center", isSmall ? "gap-1.5" : "gap-2 md:gap-4", className)}>
            {logosPago.map(({ imagen, nombre }) => (
                <div
                    key={`${nombre}-${imagen}`}
                    className={cn("relative shrink-0", isSmall ? "w-7 h-4" : "w-12 h-8")}
                    title={nombre}
                >
                    <Image
                        src={imagen}
                        alt={nombre}
                        fill
                        className="object-contain"
                        sizes={isSmall ? "28px" : "48px"}
                        unoptimized
                    />
                </div>
            ))}
        </div>
    );
}

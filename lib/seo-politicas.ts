// File: frontend/lib/seo-politicas.ts
//
// Políticas de envío y devolución en formato schema.org, para los datos
// estructurados de producto (fichas de comerciante de Google).
// Fuente: /cambios-devoluciones (política oficial) y los textos de la tienda.
// Si cambian las condiciones (por ejemplo, al cobrar envío por zonas),
// hay que actualizar SOLO este archivo.

import { SITE_URL } from "@/lib/site";

/** Hoy el envío es gratis a todo el Perú (el checkout cobra S/ 0). */
export const ENVIO_JSONLD = {
    "@type": "OfferShippingDetails",
    shippingRate: {
        "@type": "MonetaryAmount",
        value: 0,
        currency: "PEN",
    },
    shippingDestination: {
        "@type": "DefinedRegion",
        addressCountry: "PE",
    },
    deliveryTime: {
        "@type": "ShippingDeliveryTime",
        // Despacho el mismo día o al siguiente
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        // Según /hc/preguntas-frecuentes: Lima en 24 h, provincias entre 48 y 72 h
        transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
    },
} as const;

/**
 * Cambio por conveniencia (derecho de retracto): 7 días calendario desde la
 * recepción, producto sin uso y en su empaque; el envío de retorno lo paga el cliente.
 */
export const DEVOLUCION_JSONLD = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "PE",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 7,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    refundType: "https://schema.org/ExchangeRefund",
    merchantReturnLink: `${SITE_URL}/cambios-devoluciones`,
} as const;

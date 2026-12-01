// File: frontend/components/home/product/ProductDetails.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ProductWithCategoryResponse, TApiVariant } from "@/src/schemas";

import AddProductToCart from "./AddProductToCart";
import ShopNowButton from "./ShopNowButton";
import ImagenesProductoCarousel from "./ImagenesProductoCarousel";
import ProductExpandableSections from "./ProductExpandableSections";
import ColorCircle from "@/components/ui/ColorCircle";
import ProductPriceOptions from "./ProductPriceOptions";

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  producto: ProductWithCategoryResponse;
  /** Recargo de Mercado Pago (%) del admin; se usa para simular las cuotas sin mostrar el porcentaje */
  mpRecargoPorcentaje: number;
  /** true si Mercado Pago está habilitado y con credenciales (solo entonces se ofrecen cuotas) */
  mercadopagoDisponible: boolean;
};

const MAX_VISIBLE_OPTIONS = 10;

export default function ProductDetails({ producto, mpRecargoPorcentaje, mercadopagoDisponible }: Props) {
  const searchParams = useSearchParams();
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [selectedVariant, setSelectedVariant] = useState<TApiVariant | null>(null);

  const allAttributes = useMemo(() => {
    const attrs: Record<string, string[]> = {};
    producto.variants?.forEach((v) => {
      Object.entries(v.atributos).forEach(([key, value]) => {
        if (!attrs[key]) attrs[key] = [];
        if (!attrs[key].includes(value)) attrs[key].push(value);
      });
    });
    return attrs;
  }, [producto.variants]);

  useEffect(() => {
    const initialAttrs: Record<string, string> = {};
    Object.keys(allAttributes).forEach((attr) => {
      const val = searchParams.get(attr);
      if (val) initialAttrs[attr] = val;
    });

    setSelectedAttributes(initialAttrs);

    const matched = Object.keys(initialAttrs).length > 0
      ? producto.variants?.find((v) =>
        Object.keys(initialAttrs).every((k) => initialAttrs[k] === v.atributos[k])
      ) ?? null
      : null;

    setSelectedVariant(matched);
  }, [allAttributes, searchParams, producto.variants]);

  const updateSelectedVariant = (attrKey: string, attrValue: string | null) => {
    const newAttributes = { ...selectedAttributes };

    if (attrValue === null || newAttributes[attrKey] === attrValue) {
      delete newAttributes[attrKey];
    } else {
      newAttributes[attrKey] = attrValue;
    }

    setSelectedAttributes(newAttributes);

    const matchedVariant = producto.variants?.find((v) =>
      Object.keys(v.atributos).every((k) => newAttributes[k] === v.atributos[k])
    ) ?? null;

    setSelectedVariant(matchedVariant);

    const params = new URLSearchParams();
    Object.entries(newAttributes).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  };

  const hasVariants = (producto.variants?.length ?? 0) > 0;
  const isSelectionIncomplete = hasVariants && !selectedVariant;

  const getAvailableValues = (attrKey: string): string[] => {
    const values = new Set<string>();
    producto.variants?.forEach((variant) => {
      const matchesOtherAttrs = Object.entries(selectedAttributes).every(
        ([key, value]) => key === attrKey || variant.atributos[key] === value
      );
      if (matchesOtherAttrs) values.add(variant.atributos[attrKey]);
    });
    return Array.from(values).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
    );
  };

  const variantImages = useMemo(() => {
    let images: string[] = [];

    if (selectedVariant?.imagenes && selectedVariant.imagenes.length > 0) {
      images = selectedVariant.imagenes;
    } else {
      const generalImages = producto.imagenes ?? [];
      const allVariantsImages = producto.variants?.flatMap((v) => v.imagenes ?? []) ?? [];
      images = [...generalImages, ...allVariantsImages];
    }

    const cleaned = Array.from(new Set(images.filter((img) => img && img.trim() !== "")));
    return cleaned.length > 0 ? cleaned : ["/logoapp.png"];
  }, [selectedVariant, producto.imagenes, producto.variants]);

  // Sin variante elegida: se muestra el precio más bajo real de las variantes (marcado como "Desde")
  const variantPrices = (producto.variants ?? [])
    .map((v) => v.precio)
    .filter((p): p is number => typeof p === "number" && p > 0);
  const precioMinimoVariantes = variantPrices.length > 0 ? Math.min(...variantPrices) : null;
  const precioSinSeleccion = hasVariants && !selectedVariant;
  const precio = selectedVariant?.precio ?? (precioSinSeleccion ? precioMinimoVariantes : null) ?? producto.precio ?? 0;
  const varianteMinima = precioSinSeleccion
    ? producto.variants?.find((v) => v.precio === precioMinimoVariantes)
    : undefined;
  const precioComparativo =
    selectedVariant?.precioComparativo ??
    varianteMinima?.precioComparativo ??
    producto.precioComparativo ??
    null;
  const stock = !selectedVariant ? producto.stock ?? 0 : selectedVariant.stock ?? 0;
  const allAttributesSelected = Object.keys(allAttributes).every((key) => selectedAttributes[key]);

  const isOptionOutOfStock = (attrKey: string, attrValue: string) => {
    const variant = producto.variants?.find(
      (v) =>
        v.atributos[attrKey] === attrValue &&
        Object.entries(selectedAttributes).every(
          ([key, value]) => key === attrKey || v.atributos[key] === value
        )
    );
    return variant?.stock === 0;
  };

  const colorAtributo = !producto.variants?.length && (producto.atributos?.color || producto.atributos?.Color || producto.atributos?.COLOR || null);

  const tieneComplementarios =
    producto.complementarios &&
    producto.complementarios.length > 0 &&
    producto.complementarios.some((comp) => typeof comp !== "string");

  return (
    <>
      <article className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-12 gap-6 lg:gap-10 max-w-7xl mx-auto bg-background px-4 md:px-6 pt-4 pb-28 md:pb-10 rounded-lg">
        {/* Imagen y Carrusel */}
        <div className="lg:col-span-7 w-full lg:sticky lg:top-24 self-start">
          <ImagenesProductoCarousel images={variantImages} productName={producto.nombre} />
        </div>

        {/* Detalles del Producto */}
        <section className="lg:col-span-5 flex flex-col gap-6 min-w-0 w-full">
          <header className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs tracking-wide uppercase font-medium">
              <div className="flex items-center gap-1 text-brand-gris">
                {producto.brand && (
                  <Link href={`/catalogo/${producto.brand.slug}`} className="hover:text-brand-charcoal transition-colors">
                    {producto.brand.nombre}
                  </Link>
                )}
                {producto.brand && producto.line && <span>/</span>}
                {producto.line && typeof producto.line === "object" && (
                  <Link href={`/catalogo/${producto.line.slug}`} className="hover:text-brand-charcoal transition-colors">
                    {producto.line.nombre}
                  </Link>
                )}
              </div>

              {(selectedVariant?.sku || producto.sku) && (
                <span className="text-brand-gris font-normal normal-case">
                  SKU: {selectedVariant?.sku || producto.sku}
                </span>
              )}
            </div>

            <h1 className="text-xl md:text-2xl font-medium text-brand-charcoal tracking-tight leading-tight">
              {producto.nombre}
            </h1>

            {!producto.variants?.length && colorAtributo && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs text-brand-gris">Color:</span>
                <div className="flex items-center gap-1.5">
                  {(Array.isArray(colorAtributo) ? colorAtributo : [colorAtributo]).map((c) => (
                    <ColorCircle key={c} color={c} size={16} />
                  ))}
                </div>
              </div>
            )}

            {stock === 0 && (
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-medium text-brand-charcoal bg-brand-silver-border px-2.5 py-1 rounded-sm">
                  Sin stock
                </span>
              </div>
            )}
          </header>

          {/* Precios: tarjeta de precio, PowerPay y efectivo (iPhone) */}
          <ProductPriceOptions
            precio={precio}
            precioComparativo={precioComparativo}
            esDesde={precioSinSeleccion}
            categoriaNombre={producto.categoria?.nombre}
            categoriaSlug={producto.categoria?.slug}
            mpRecargoPorcentaje={mpRecargoPorcentaje}
            mercadopagoDisponible={mercadopagoDisponible}
          />

          {/* Variantes y Atributos */}
          <div className="space-y-5">
            {Object.entries(allAttributes).map(([key]) => {
              const availableValues = getAvailableValues(key);
              const isColor = key.toLowerCase() === "color";
              const useDropdown = !isColor && availableValues.length > MAX_VISIBLE_OPTIONS;

              return (
                <fieldset key={key} className="space-y-2.5">
                  <legend className="text-xs font-semibold tracking-wide uppercase text-brand-gris">
                    {key}:{" "}
                    {selectedAttributes[key] && (
                      <span className="text-brand-charcoal capitalize font-semibold ml-1">
                        {selectedAttributes[key]}
                      </span>
                    )}
                  </legend>

                  {isColor ? (
                    <div className="flex flex-wrap gap-3">
                      {availableValues.map((val) => {
                        const outOfStock = isOptionOutOfStock(key, val);
                        const selected = selectedAttributes[key] === val;
                        const variantForValue = producto.variants?.find((v) => v.atributos[key] === val);

                        return (
                          <button
                            type="button"
                            key={val}
                            onClick={() => !outOfStock && updateSelectedVariant(key, val)}
                            disabled={outOfStock}
                            title={val}
                            className={cn(
                              "relative flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-150 bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-action focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                              selected
                                ? "border-brand-charcoal ring-2 ring-brand-action ring-offset-2 ring-offset-background shadow-sm"
                                : "border-brand-silver-border",
                              !outOfStock && !selected && "hover:border-brand-action hover:shadow-sm cursor-pointer",
                              outOfStock && "cursor-not-allowed opacity-60"
                            )}
                          >
                            <div className="relative w-7 h-7 rounded-full border border-brand-silver-border overflow-hidden shrink-0">
                              <ColorCircle color={variantForValue?.atributos[key] || val} size={28} />
                              {outOfStock && (
                                <span className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                                  <div className="w-[120%] border-t border-brand-gris -rotate-45" />
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : useDropdown ? (
                    <Select
                      value={selectedAttributes[key] || ""}
                      onValueChange={(val) => updateSelectedVariant(key, val)}
                    >
                      <SelectTrigger className="w-full max-w-xs border-brand-silver-border bg-background text-brand-charcoal text-sm h-10 rounded-md">
                        <SelectValue placeholder="Seleccionar opción" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-brand-silver-border text-brand-charcoal">
                        {availableValues.map((val) => {
                          const outOfStock = isOptionOutOfStock(key, val);
                          return (
                            <SelectItem
                              key={val}
                              value={val}
                              disabled={outOfStock}
                              className={cn(
                                "cursor-pointer text-sm",
                                outOfStock && "line-through text-brand-gris decoration-brand-gris"
                              )}
                            >
                              {val}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {availableValues.map((val) => {
                        const outOfStock = isOptionOutOfStock(key, val);
                        const selected = selectedAttributes[key] === val;
                        return (
                          <button
                            type="button"
                            key={val}
                            onClick={() => !outOfStock && updateSelectedVariant(key, val)}
                            disabled={outOfStock}
                            className={cn(
                              "h-9 px-4 text-xs font-medium border rounded-md transition-all relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-action focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                              selected
                                ? "border-brand-charcoal bg-brand-charcoal text-background font-semibold shadow-sm cursor-pointer"
                                : outOfStock
                                  ? "border-brand-silver-border bg-brand-silver-border/40 text-brand-gris cursor-not-allowed line-through decoration-brand-gris"
                                  : "border-brand-silver-border bg-background text-brand-charcoal hover:border-brand-action hover:bg-brand-action/10 cursor-pointer"
                            )}
                          >
                            <span className="block">
                              {val}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </fieldset>
              );
            })}
          </div>

          {/* Acciones de Compra */}
          <div className="flex flex-col sm:flex-row sm:items-stretch gap-2">
            <div className="hidden md:block flex-1 w-full">
              <AddProductToCart
                product={producto}
                variant={selectedVariant ?? undefined}
              />
            </div>
            <div className="flex-1 w-full">
              <ShopNowButton
                disabled={stock <= 0}
                product={producto}
                variant={selectedVariant ?? undefined}
                isSelectionIncomplete={isSelectionIncomplete}
              />
            </div>
          </div>

          {/* Información y Confianza */}
          <div className="flex flex-col gap-3">
            {/* Tarjeta de Garantía (configurable por producto desde el admin) */}
            {producto.mostrarGarantia !== false && (
            <div className="flex items-center justify-between p-3 rounded-xl border border-brand-silver-border bg-background">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-brand-charcoal">
                <ShieldCheck className="w-5 h-5 text-brand-action shrink-0" />
                <span>{producto.textoGarantia?.trim() || "1 año de garantía Apple"}</span>
              </div>
              <Link
                href="/cambios-devoluciones"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-brand-gris hover:text-brand-charcoal transition-colors underline-offset-2 hover:underline whitespace-nowrap"
              >
                Ver más detalles
              </Link>
            </div>
            )}

            {/* Enlace de Consulta */}
            <a
              href={`https://wa.me/51902900653?text=Consulta%20${encodeURIComponent(producto.nombre)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center text-xs font-medium text-brand-gris hover:text-brand-charcoal transition-colors py-1"
            >
              ¿Tienes dudas? Consultar por WhatsApp
            </a>

            {/* Fichas Plegables */}
            <ProductExpandableSections producto={producto} />
          </div>

          {/* Productos Complementarios */}
          {tieneComplementarios && (
            <div className="pt-6 border-t border-brand-silver-border">
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-sm md:text-base font-semibold text-brand-charcoal">
                  Complementa tu compra
                </h2>
                <span className="text-[10px] font-bold uppercase bg-destructive text-white px-2 py-0.5 rounded-sm">
                  Hasta 20% Dcto
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {producto.complementarios.map((comp) => {
                  const isPopulated = typeof comp !== "string";
                  if (!isPopulated) return null;

                  return (
                    <Link
                      key={comp._id}
                      href={`/productos/${comp.slug}`}
                      className="group flex flex-col justify-between p-3 rounded-xl transition-all hover:border-brand-charcoal bg-background border border-brand-silver-border"
                    >
                      <div className="space-y-2.5">
                        <div className="relative aspect-square overflow-hidden rounded-lg bg-background w-full">
                          <Image
                            src={comp.imagenes?.[0] || "/logo.png"}
                            alt={comp.nombre}
                            fill
                            className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                            unoptimized
                          />
                        </div>
                        <h4 className="text-xs font-medium text-brand-charcoal leading-snug line-clamp-2 uppercase tracking-tight">
                          {comp.nombre}
                        </h4>
                      </div>
                      <p className="text-sm font-bold text-brand-charcoal pt-2">
                        S/ {Number(comp.precio ?? 0).toFixed(2)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </article>

      {/* Floating Action Bar para Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-background border-t border-brand-silver-border p-4 shadow-lg z-50">
        <AddProductToCart
          product={producto}
          variant={allAttributesSelected ? selectedVariant ?? undefined : undefined}
        />
      </div>
    </>
  );
}
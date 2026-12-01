// app/productos/[slug]/ProductPageServer.tsx
import ProductDetails from '@/components/home/product/ProductDetails';
import ProductosRelated from '@/components/home/product/ProductosRelated';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import RecentViewed from '@/components/home/product/RecentViewed';
import type { ProductWithCategoryResponse } from '@/src/schemas';
import { routes } from "@/lib/routes";
import { obtenerConfiguracionPagos } from '@/src/modules/configuracion/services/configuracion.service';

type Props = {
    producto: ProductWithCategoryResponse;
};

export default async function ProductPageServer({ producto }: Props) {
    if (!producto) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center py-10 space-y-4">
                <h1 className="text-2xl font-bold text-brand-charcoal">Producto no encontrado</h1>
                <p className="text-brand-gris">El producto que buscas no existe o ha sido retirado.</p>
            </div>
        );
    }

    const breadcrumbSegments = [
        { label: "Catálogo", href: routes.catalog() }
    ];

    if (producto.categoria && typeof producto.categoria === 'object') {
        breadcrumbSegments.push({
            label: producto.categoria.nombre,
            href: routes.catalog({ category: producto.categoria.slug })
        });
    }

    if (producto.brand && typeof producto.brand === 'object') {
        breadcrumbSegments.push({
            label: producto.brand.nombre,
            href: routes.catalog({
                category: typeof producto.categoria === 'object' ? producto.categoria.slug : undefined,
                brand: producto.brand.slug
            })
        });
    }

    if (producto.line && typeof producto.line === 'object') {
        breadcrumbSegments.push({
            label: producto.line.nombre,
            href: routes.catalog({
                category: typeof producto.categoria === 'object' ? producto.categoria.slug : undefined,
                brand: typeof producto.brand === 'object' ? producto.brand.slug : undefined,
                line: producto.line.slug
            })
        });
    }

    const configPagos = await obtenerConfiguracionPagos();

    return (
        <>
            <section className="container mx-auto px-2 md:px-6 pt-1">
                <Breadcrumbs
                    items={breadcrumbSegments}
                    current={producto.nombre}
                />

                <div className="flex flex-col lg:flex-row md:gap-10">
                    <div className="w-full">
                        <ProductDetails
                            producto={producto}
                            mpRecargoPorcentaje={configPagos.mpRecargoPorcentaje}
                            mercadopagoDisponible={configPagos.mercadopagoDisponible}
                        />
                    </div>
                </div>
            </section>

            <section className="container mx-auto px-4 md:px-6 py-10 border-t border-brand-silver-border">
                <ProductosRelated slug={producto.slug} />
            </section>

            <section className="container mx-auto px-4 md:px-6 pb-12">
                <RecentViewed currentProduct={producto} />
            </section>
        </>
    );
}
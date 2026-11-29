import Link from "next/link";
import type { Metadata } from "next";
import { buildHcMetadata } from "@/lib/hc-seo";

export const metadata: Metadata = buildHcMetadata({
    title: "Políticas de privacidad",
    description: "Política de privacidad y protección de datos personales de Neoshop Importaciones, conforme a la Ley N° 29733.",
    path: "/hc/politicas-de-privacidad",
});

const CORREO = "neoshopimportaciones@gmail.com";
const TELEFONO = "902 900 653";

export default function PoliticasPrivacidadPage() {
    return (
        <article className="max-w-3xl mx-auto py-4 md:py-8 text-brand-charcoal leading-relaxed">
            <header className="mb-12 border-b border-brand-silver-border pb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-brand-charcoal mb-4">Políticas de privacidad</h1>
                <p className="text-sm text-brand-gris">
                    Última actualización: 02 de junio de 2026.
                </p>
                <p className="text-sm text-brand-charcoal/80 mt-3">
                    En <strong>Neoshop Importaciones</strong> protegemos tu información personal conforme a la{" "}
                    <strong>Ley N° 29733 (Ley de Protección de Datos Personales)</strong> y su Reglamento vigente en el Perú.
                </p>
            </header>

            <div className="space-y-10">
                <section>
                    <h2 className="text-lg font-bold mb-3">1. Responsable del tratamiento</h2>
                    <p className="text-sm">
                        Tus datos personales son gestionados por <strong>Neoshop Importaciones</strong>, con RUC N° <strong>20613242784</strong> y domicilio legal en <strong>Pasaje Nicolás Alcázar 182, Pueblo Libre, Lima, Perú</strong>.
                    </p>
                </section>

                <section>
                    <h2 className="text-lg font-bold mb-3">2. Información que recopilamos</h2>
                    <p className="text-sm mb-2">Para brindarte nuestros servicios, recolectamos:</p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                        <li><strong>Datos identificativos:</strong> nombres, apellidos, DNI o carnet de extranjería.</li>
                        <li><strong>Datos de contacto:</strong> correo electrónico, teléfono móvil y dirección de despacho.</li>
                        <li><strong>Datos transaccionales:</strong> historial de compras, preferencias de productos y detalles de pago (procesados por pasarelas seguras).</li>
                        <li><strong>Datos de navegación:</strong> información técnica capturada mediante cookies (dirección IP, navegador y comportamiento en el sitio).</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-lg font-bold mb-3">3. Finalidad del tratamiento</h2>
                    <p className="text-sm mb-2">Utilizamos tu información para:</p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                        <li>Procesar, gestionar y dar seguimiento a tus pedidos hasta su entrega final.</li>
                        <li>Atender tus consultas, solicitudes de soporte y reclamos por nuestros canales oficiales.</li>
                        <li>Cumplir con las obligaciones contables y tributarias exigidas por la SUNAT.</li>
                        <li>Enviar promociones o boletines informativos, solo con tu consentimiento explícito.</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-lg font-bold mb-3">4. Derechos ARCO</h2>
                    <p className="text-sm mb-2">
                        Puedes ejercer en cualquier momento tus derechos <strong>ARCO</strong> (Acceso, Rectificación, Cancelación y Oposición):
                    </p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                        <li><strong>Acceso:</strong> conocer qué datos personales tenemos registrados sobre ti.</li>
                        <li><strong>Rectificación:</strong> corregir o actualizar tus datos si están incompletos o son erróneos.</li>
                        <li><strong>Cancelación:</strong> solicitar la eliminación de tus datos de nuestra base.</li>
                        <li><strong>Oposición:</strong> oponerte al uso de tus datos con fines comerciales o de marketing.</li>
                    </ul>
                </section>

                <section className="bg-brand-charcoal text-white p-8 rounded-xl">
                    <h2 className="text-lg font-bold mb-3">Seguridad y transferencia</h2>
                    <p className="text-sm text-brand-silver">
                        Aplicamos medidas técnicas, físicas y organizativas para proteger tu información. Tus datos solo se comparten con terceros cuando es estrictamente necesario para la logística (empresas de transporte) o el procesamiento de pagos. <strong className="text-white">No vendemos ni alquilamos bases de datos a terceros.</strong>
                    </p>
                </section>
            </div>

            <footer className="mt-16 border-t border-brand-silver-border pt-10 text-center">
                <h2 className="text-sm font-bold mb-3">¿Deseas ejercer tus derechos ARCO?</h2>
                <p className="text-sm text-brand-charcoal/80 mb-1">
                    Escríbenos a{" "}
                    <a href={`mailto:${CORREO}`} className="font-bold underline underline-offset-4">{CORREO}</a>
                </p>
                <p className="text-sm text-brand-gris mb-6">
                    WhatsApp / teléfono: {TELEFONO} · Lunes a sábado, 12:00 pm – 8:00 pm
                </p>
                <Link
                    href="/hc/contacto-y-soporte"
                    className="inline-block text-sm font-bold bg-brand-charcoal text-white px-6 py-3 rounded-full hover:opacity-90 transition"
                >
                    ¿Necesitas ayuda? Contáctanos
                </Link>
            </footer>
        </article>
    );
}

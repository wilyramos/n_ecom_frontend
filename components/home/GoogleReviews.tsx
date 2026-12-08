// File: frontend/components/home/GoogleReviews.tsx
//
// Sección de comentarios de Google de la portada. Muestra los que el admin marcó como
// visibles (Panel → Comentarios de Google), en su orden. Si todavía no hay ninguno o la
// API no responde, usa los comentarios que la web mostraba antes.

import { formatDistanceToNowStrict } from "date-fns";
import { es } from "date-fns/locale";
import GoogleReviewsCarousel, { type ReviewCarouselItem } from "./GoogleReviewsCarousel";
import { obtenerResenasPublicas } from "@/src/modules/resenas/services/resenas.service";
import { RESENAS_INICIALES } from "@/src/modules/resenas/data/resenas-iniciales";

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default async function GoogleReviews() {
    const resenas = await obtenerResenasPublicas();

    const items: ReviewCarouselItem[] =
        resenas && resenas.length > 0
            ? resenas.map((r) => ({
                  id: r._id,
                  name: r.autor,
                  text: r.texto,
                  date: capitalizar(formatDistanceToNowStrict(new Date(r.fecha), { addSuffix: true, locale: es })),
                  stars: r.estrellas,
                  profilePhotoUrl: r.foto,
              }))
            : RESENAS_INICIALES.map((r, i) => ({
                  id: `inicial-${i}`,
                  name: r.autor,
                  text: r.texto,
                  date: r.fechaTexto,
                  stars: 5,
                  profilePhotoUrl: r.foto,
              }));

    return <GoogleReviewsCarousel reviews={items} />;
}

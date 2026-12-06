// File: frontend/lib/cloudinary-loader.ts
//
// Loader de next/image. Las imágenes de Cloudinary se piden ya optimizadas a Cloudinary
// (formato automático, calidad automática y ancho justo), sin pasar por la optimización
// de imágenes de Vercel, cuyo cupo del plan se agotó (respondía 402 y las imágenes no cargaban).
// El resto (archivos de /public, avatares de Google) se sirve tal cual.

const MARCA = '/image/upload/';

export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.startsWith('https://res.cloudinary.com/') && src.includes(MARCA)) {
    const [base, resto] = src.split(MARCA);
    const calidad = quality ? `q_${quality}` : 'q_auto';
    // c_limit: nunca agranda una imagen más allá de su tamaño original
    return `${base}${MARCA}f_auto,${calidad},c_limit,w_${width}/${resto}`;
  }
  // Archivos locales: el parámetro solo identifica el ancho (el archivo estático lo ignora)
  if (src.startsWith('/')) return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
  return src;
}

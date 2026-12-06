// File: frontend/next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 15 requiere estas opciones bajo `experimental`; en la raíz se ignoran (y Next avisa).
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  
  images: {
    // Sin optimización de Vercel en ninguna imagen (equivale a `unoptimized` en cada <Image>):
    // el cupo del plan se agotó y respondía 402, así que las imágenes no cargaban.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "www.neoshopimportaciones.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" }, 
    ],
  },

  async redirects() {
    return [
      {
        source: '/productos',
        destination: '/catalogo',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
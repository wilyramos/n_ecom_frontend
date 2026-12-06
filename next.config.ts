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
    // Optimización vía Cloudinary (ver lib/cloudinary-loader.ts) en lugar de la de Vercel
    loader: "custom",
    loaderFile: "./lib/cloudinary-loader.ts",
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
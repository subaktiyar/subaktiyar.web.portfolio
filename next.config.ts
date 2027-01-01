import type { NextConfig } from "next";

// Domain gambar. Dibaca saat build, jadi build ulang setelah menggantinya.
const media = process.env.NEXT_PUBLIC_MEDIA_URL ? new URL(`${process.env.NEXT_PUBLIC_MEDIA_URL}/media/**`) : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: media ? [media] : [],
    // Next.js menolak gambar dari alamat lokal, kecuali untuk storage pengembangan
    dangerouslyAllowLocalIP: media?.hostname === "localhost",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

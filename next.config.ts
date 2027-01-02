import type { NextConfig } from "next";

// Domain gambar. Dibaca saat build, jadi build ulang setelah menggantinya.
const media = process.env.NEXT_PUBLIC_MEDIA_URL ? new URL(`${process.env.NEXT_PUBLIC_MEDIA_URL}/**`) : null;

const nextConfig: NextConfig = {
  // "use cache" tanpa cacheComponents. Di Cloudflare, cacheComponents membuat halaman yang
  // dirender setelah build menggantung: github.com/opennextjs/opennextjs-cloudflare/issues/1518
  experimental: { useCache: true },
  images: {
    remotePatterns: media ? [media] : [],
    // Next.js menolak gambar dari alamat lokal, kecuali untuk storage pengembangan
    dangerouslyAllowLocalIP: media?.hostname === "localhost",
  },
};

export default nextConfig;

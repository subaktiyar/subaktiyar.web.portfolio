import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { cache } from "react";

/**
 * Klien database untuk satu request. Jangan disimpan di variabel global:
 * Cloudflare Workers melarang koneksi dipakai lagi oleh request lain.
 * `maxUses: 1` menutup koneksi setelah dipakai, karena alasan yang sama.
 */
export const getDb = cache(
  () => new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, maxUses: 1 }) }),
);

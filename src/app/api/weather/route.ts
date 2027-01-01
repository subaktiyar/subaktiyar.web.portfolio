import { connection } from "next/server";
import { getProfile } from "@/lib/queries";
import { getWeather } from "@/lib/weather";

/** Cuaca di kota pemilik. Kotanya dari studio, jadi lokasi pengunjung tidak pernah dipakai atau dikirim. */
export async function GET() {
  await connection(); // jangan dibuat saat build
  const { city } = await getProfile();
  return Response.json(await getWeather(city), { headers: { "Cache-Control": "public, max-age=300" } });
}

import { notFound } from "next/navigation";
import { z } from "zod";

/** Segmen [id] di studio: "new" menjadi null, selain UUID menjadi 404 */
export function parseRecordId(id: string) {
  if (id === "new") return null;
  return z.uuid().safeParse(id).success ? id : notFound();
}

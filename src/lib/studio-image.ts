import "server-only";
import type { Media } from "@prisma/client";
import type { StudioImage } from "./images";
import { mediaUrl } from "./storage";

/** Gambar berstatus ready selalu punya lebar dan tinggi (dijaga CHECK di database) */
export const studioImage = (m: Media, text = m.alt): StudioImage => ({
  id: m.id,
  url: mediaUrl(m.storageKey),
  width: m.width ?? 1,
  height: m.height ?? 1,
  text,
});

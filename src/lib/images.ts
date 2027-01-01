/** Aturan file gambar, dipakai browser dan server */
export const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;
export type ImageType = keyof typeof IMAGE_TYPES;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type StudioImage = { id: string; url: string; width: number; height: number; text: string };

"use server";
import { randomUUID } from "node:crypto";
import { imageSize } from "image-size";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, type ImageType, type StudioImage } from "@/lib/images";
import { requireOwner } from "@/lib/session";
import { keyPrefix, mediaUrl, readObject, signUpload } from "@/lib/storage";

const fileInput = z.object({
  name: z.string().min(1).max(200),
  type: z.enum(Object.keys(IMAGE_TYPES) as [ImageType, ...ImageType[]]),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES),
});

export async function createUpload(file: z.input<typeof fileInput>) {
  await requireOwner();
  const { name, type, size } = fileInput.parse(file);
  const storageKey = `${keyPrefix}${randomUUID()}.${IMAGE_TYPES[type]}`;
  const uploadUrl = await signUpload(storageKey, type, size);
  const { id } = await getDb().media.create({
    data: { storageKey, originalName: name, mimeType: type, sizeBytes: size },
  });
  return { id, uploadUrl };
}

/** Mengembalikan null bila isi file bukan gambar yang didaftarkan */
export async function completeUpload(id: string): Promise<Omit<StudioImage, "text"> | null> {
  await requireOwner();
  const media = await getDb().media.findUniqueOrThrow({ where: { id: z.uuid().parse(id) } });
  const bytes = await readObject(media.storageKey);

  // Tipe dari browser tidak dipercaya. Yang dipakai adalah isi file.
  let size;
  try {
    size = imageSize(bytes);
  } catch {
    return null;
  }
  const expected = IMAGE_TYPES[media.mimeType as ImageType];
  const sameType = size.type === expected || (expected === "avif" && size.type === "heif");
  if (!sameType || bytes.length !== media.sizeBytes) return null;

  // Foto ponsel sering disimpan miring. Orientasi 5 sampai 8 menukar lebar dan tinggi.
  const turned = (size.orientation ?? 1) >= 5;
  const [width, height] = turned ? [size.height, size.width] : [size.width, size.height];
  await getDb().media.update({ where: { id: media.id }, data: { width, height, status: "ready" } });
  return { id: media.id, url: mediaUrl(media.storageKey), width, height };
}

import "server-only";
import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const {
  S3_ENDPOINT,
  S3_REGION = "auto",
  S3_BUCKET: Bucket,
  S3_ACCESS_KEY_ID: accessKeyId,
  S3_SECRET_ACCESS_KEY: secretAccessKey,
  NEXT_PUBLIC_MEDIA_URL,
} = process.env;

/** Folder milik lingkungan ini, misalnya "development/". Kunci lengkapnya disimpan di database. */
export const keyPrefix = `${process.env.S3_PREFIX || "media"}/`;

export const storageReady = Boolean(Bucket && accessKeyId && secretAccessKey && NEXT_PUBLIC_MEDIA_URL);

let client: S3Client | undefined;
function s3() {
  if (!storageReady) throw new Error("File storage belum diatur. Lihat docs/03-file-storage.md");
  return (client ??= new S3Client({
    region: S3_REGION,
    endpoint: S3_ENDPOINT || undefined,
    forcePathStyle: true,
    // Tanpa ini SDK menambahkan checksum yang tidak dikirim browser
    requestChecksumCalculation: "WHEN_REQUIRED",
    credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
  }));
}

/** URL untuk satu PUT dari browser. Tipe dan ukuran ikut ditandatangani. */
export const signUpload = (Key: string, ContentType: string, ContentLength: number) =>
  getSignedUrl(s3(), new PutObjectCommand({ Bucket, Key, ContentType, ContentLength }), {
    expiresIn: 300,
    signableHeaders: new Set(["content-type", "content-length"]),
  });

export async function readObject(Key: string) {
  const res = await s3().send(new GetObjectCommand({ Bucket, Key }));
  return res.Body!.transformToByteArray();
}

export async function deleteObjects(keys: string[]) {
  for (let i = 0; i < keys.length; i += 1000) {
    const Objects = keys.slice(i, i + 1000).map((Key) => ({ Key }));
    const res = await s3().send(new DeleteObjectsCommand({ Bucket, Delete: { Objects, Quiet: true } }));
    if (res.Errors?.length) throw new Error(`${res.Errors.length} file gagal dihapus dari storage`);
  }
}

export const mediaUrl = (key: string) => `${NEXT_PUBLIC_MEDIA_URL}/${key}`;

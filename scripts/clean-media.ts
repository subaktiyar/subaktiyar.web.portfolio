// Menghapus file yang tidak dipakai lebih dari sehari. Jalankan sekali sehari lewat cron.
import { getDb } from "@/lib/db";
import { deleteObjects, keyPrefix, storageReady } from "@/lib/storage";

const db = getDb();

async function main() {
  if (!storageReady) throw new Error("File storage belum diatur, tidak ada yang dihapus.");
  // Hanya folder lingkungan ini, karena database percobaan bisa berupa salinan dari produksi.
  // Baris dihapus dulu. Jika langkah kedua gagal, yang tersisa hanya file tak terpakai di bucket.
  const rows = await db.$queryRaw<{ storage_key: string }[]>`
    DELETE FROM media m
    WHERE m.created_at < now() - interval '1 day'
      AND starts_with(m.storage_key, ${keyPrefix})
      AND NOT EXISTS (SELECT 1 FROM posts p WHERE p.cover_media_id = m.id)
      AND NOT EXISTS (SELECT 1 FROM project_screenshots s WHERE s.media_id = m.id)
      AND NOT EXISTS (SELECT 1 FROM profile f WHERE f.photo_media_id = m.id)
    RETURNING m.storage_key`;
  await deleteObjects(rows.map((r) => r.storage_key));
  console.log(`${rows.length} file dihapus.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

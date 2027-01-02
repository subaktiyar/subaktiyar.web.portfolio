import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: doQueue, // halaman kedaluwarsa dibuat ulang di latar
  tagCache: doShardedTagCache(), // updateTag() dari studio
  // Halaman publik dikirim dari cache tanpa menjalankan Next.js, supaya hemat CPU.
  // Tidak bisa dipakai bersama cacheComponents.
  enableCacheInterception: true,
});

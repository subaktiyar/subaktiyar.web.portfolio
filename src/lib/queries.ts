import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./db";
import { sunTimes } from "./daylight";
import { isExpired, jakartaToday } from "./format";
import { placeOf } from "./places";

export async function getProfile() {
  "use cache";
  cacheTag("profile");
  cacheLife("max");
  return getDb().profile.findUniqueOrThrow({ where: { id: 1 }, include: { photo: true } });
}

/** Kota yang dipilih di studio, dengan jam terbit dan terbenam hari ini */
export async function getHere() {
  "use cache";
  cacheTag("profile");
  cacheLife("days");
  const place = placeOf((await getProfile()).city);
  return { name: place.name, timeZone: place.timeZone, sun: sunTimes(place, new Date()) };
}

export async function getSkillGroups() {
  "use cache";
  cacheTag("profile");
  cacheLife("max");
  return getDb().skillGroup.findMany({ orderBy: { position: "asc" } });
}

export async function getProjects() {
  "use cache";
  cacheTag("projects");
  cacheLife("max");
  return getDb().project.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
}

export async function getExperiences() {
  "use cache";
  cacheTag("experiences");
  cacheLife("max");
  return getDb().experience.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
}

export async function getEducations() {
  "use cache";
  cacheTag("educations");
  cacheLife("max");
  return getDb().education.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
}

export async function getCertifications() {
  "use cache";
  cacheTag("certifications");
  cacheLife("days"); // `expired` berganti tanpa deploy
  const rows = await getDb().certification.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  return rows.map((c) => ({ ...c, expired: isExpired(c.expiresOn) }));
}

export async function getProject(slug: string) {
  "use cache";
  cacheTag("projects");
  cacheLife("max");
  return getDb().project.findUnique({
    where: { slug },
    include: { screenshots: { include: { media: true }, orderBy: [{ position: "asc" }, { id: "asc" }] } },
  });
}

/** null bila tidak ada, masih draft, atau belum waktunya terbit */
export async function getPublishedPost(slug: string) {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  return getDb().post.findFirst({
    where: { slug, publishedOn: { lte: jakartaToday() } },
    include: { cover: true },
  });
}

type PublishedPost = { slug: string; title: string; summary: string; publishedOn: Date };

export async function getPublishedPosts() {
  "use cache";
  cacheTag("posts");
  cacheLife("hours"); // post bertanggal masa depan muncul tanpa deploy
  return getDb().$queryRaw<PublishedPost[]>`
    SELECT slug, title, summary, published_on AS "publishedOn"
    FROM posts
    WHERE published_on <= (now() AT TIME ZONE 'Asia/Jakarta')::date
    ORDER BY published_on DESC, id DESC`;
}

/** Waktu sekarang sebagai tahun pecahan, misalnya 2026.5 */
export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  const now = new Date();
  const year = now.getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  return year + (now.getTime() - start) / (Date.UTC(year + 1, 0, 1) - start);
}

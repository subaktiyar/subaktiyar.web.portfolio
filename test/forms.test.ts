import assert from "node:assert/strict";
import { test } from "node:test";
import { certificationSchema, experienceSchema, parseForm, postSchema, profileSchema, projectSchema, slugify } from "@/lib/forms";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const IMAGE = "3f0e8a52-5d0c-4b53-9a57-0f1f6b1d2c3e";

const post = { title: "Hello", summary: "Short", body: "Text", tag: "Tech" };
const project = {
  title: "NetPulse", summary: "Short", techStack: "Go, Redis\nDocker,", category: "platform", status: "active",
  period: "2024 – now", position: "1", showInCv: "yes",
};
const experience = { role: "Engineer", organization: "Acme", results: "One\n\n Two ", techStack: "", period: "2021", position: "0" };
const certification = { name: "CKA", issuer: "CNCF", issuedOn: "2025-03", showInCv: "no", position: "1" };
const profile = {
  headline: "H", intro: "I", about: "A", skills: "Web: TypeScript, React\nInfra: Docker", displayName: "B", fullName: "B",
  city: "Surabaya, Indonesia", email: "someone@example.com",
};

test("slug dibuat dari judul", () => {
  assert.equal(slugify("Café & Bakti’s Notes!"), "cafe-baktis-notes");
  assert.equal(parseForm(postSchema, form(post)).data?.slug, "hello");
  assert.equal(parseForm(postSchema, form({ ...post, slug: "my-own" })).data?.slug, "my-own");
});

test("slug yang tidak aman untuk alamat ditolak", () => {
  for (const slug of ["Hello World", "a--b", "-a", "../x"]) assert.ok(parseForm(postSchema, form({ ...post, slug })).errors?.slug, slug);
  assert.ok(parseForm(postSchema, form({ ...post, title: "你好" })).errors?.slug);
});

test("isian wajib yang kosong memberi pesan di kolomnya", () => {
  const { errors } = parseForm(postSchema, form({ ...post, title: "  ", tag: "Other" }));
  assert.deepEqual(errors, { title: "Add a title", tag: "Choose a tag" });
});

test("tanggal terbit boleh kosong, tetapi harus tanggal yang ada", () => {
  assert.equal(parseForm(postSchema, form({ ...post, publishedOn: "" })).data?.publishedOn, null);
  assert.ok(parseForm(postSchema, form({ ...post, publishedOn: "2026-02-30" })).errors?.publishedOn);
});

test("rentang tahun dibaca menjadi tahun mulai dan selesai", () => {
  const years = (period: string) => {
    const { data } = parseForm(projectSchema, form({ ...project, period }));
    return data && [data.startYear, data.endYear];
  };
  assert.deepEqual(years("2024 – now"), [2024, null]);
  assert.deepEqual(years("2022-2024"), [2022, 2024]);
  assert.deepEqual(years("2024"), [2024, 2024]);
  for (const wrong of ["2024 – 2022", "1889", "now", "2024 –"]) assert.equal(years(wrong), undefined, wrong);
});

test("daftar teknologi dan hasil kerja dirapikan", () => {
  assert.deepEqual(parseForm(projectSchema, form(project)).data?.techStack, ["Go", "Redis", "Docker"]);
  assert.deepEqual(parseForm(experienceSchema, form(experience)).data?.results, ["One", "Two"]);
});

test("link hanya boleh http atau https", () => {
  assert.equal(parseForm(projectSchema, form({ ...project, liveUrl: "https://example.com" })).data?.liveUrl, "https://example.com");
  for (const liveUrl of ["javascript:alert(1)", "example.com", "ftp://example.com"])
    assert.ok(parseForm(projectSchema, form({ ...project, liveUrl })).errors?.liveUrl, liveUrl);
});

test("gambar yang rusak, ganda, atau terlalu banyak ditolak", () => {
  const cover = (value: unknown) => parseForm(postSchema, form({ ...post, cover: typeof value === "string" ? value : JSON.stringify(value) }));
  assert.equal(cover([{ id: IMAGE, text: "Alt" }]).data?.cover.length, 1);
  assert.ok(cover("{rusak").errors?.cover);
  assert.ok(cover([{ id: "bukan-uuid", text: "" }]).errors?.cover);
  assert.ok(cover([{ id: IMAGE, text: "" }, { id: "9b2f7a10-1c34-4d2e-8f55-6a7b8c9d0e1f", text: "" }]).errors?.cover);
  const twice = JSON.stringify([{ id: IMAGE, text: "" }, { id: IMAGE, text: "" }]);
  assert.equal(parseForm(projectSchema, form({ ...project, screenshots: twice })).errors?.screenshots, "Each image can only be used once");
});

test("sertifikat tidak boleh kedaluwarsa sebelum terbit", () => {
  const { data } = parseForm(certificationSchema, form(certification));
  assert.equal(data?.issuedOn.toISOString(), "2025-03-01T00:00:00.000Z");
  assert.equal(data?.expiresOn, null);
  assert.ok(parseForm(certificationSchema, form({ ...certification, expiresOn: "2025-02" })).errors?.expiresOn);
  assert.ok(parseForm(certificationSchema, form({ ...certification, issuedOn: "2025-13" })).errors?.issuedOn);
});

test("profile: zona waktu mengikuti kota, dan kota di luar daftar ditolak", () => {
  const { data } = parseForm(profileSchema, form(profile));
  assert.equal(data?.profile.city, "Surabaya, Indonesia");
  assert.equal(data?.profile.timezone, "Asia/Jakarta");
  assert.ok(parseForm(profileSchema, form({ ...profile, city: "Atlantis" })).errors?.city);
});

test("profile: keahlian dibaca per baris", () => {
  assert.deepEqual(parseForm(profileSchema, form(profile)).data?.skills, [
    { name: "Web", items: ["TypeScript", "React"], position: 1 },
    { name: "Infra", items: ["Docker"], position: 2 },
  ]);
  for (const skills of ["TypeScript", "Web:", "Web: A\nWeb: B"]) assert.ok(parseForm(profileSchema, form({ ...profile, skills })).errors?.skills, skills);
});

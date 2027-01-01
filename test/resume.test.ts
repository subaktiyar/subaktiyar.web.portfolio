import assert from "node:assert/strict";
import { test } from "node:test";
import { PDFDocument } from "pdf-lib";
import { resumeMarkdown, resumePdf, type Resume } from "@/lib/resume";

const resume: Resume = {
  name: "Test Person", address: "example.com/resume", role: "Engineer at Acme", city: "Jakarta, Indonesia", email: "someone@example.com", phone: null,
  links: [{ label: "Website", url: "https://example.com" }], summary: "Builds things.",
  experience: [{ title: "Engineer, Acme", period: "2024 – Present", results: ["Did one", "Did two"], tech: "Go, Redis" }],
  projects: [{ title: "NetPulse", period: "2025", summary: "A tool.", tech: "" }],
  skills: ["Web: TypeScript, React"],
  education: [{ title: "Informatics, University", period: "2015 – 2019" }],
  certifications: [{ title: "CKA, CNCF", period: "Mar 2025 – Mar 2028", credentialId: "ABC-1", url: null }],
};
const empty: Resume = { ...resume, role: "", summary: "", links: [], experience: [], projects: [], skills: [], education: [], certifications: [] };

test("Markdown memuat semua bagian secara berurutan", () => {
  const text = resumeMarkdown(resume);
  assert.deepEqual(text.match(/^## .+$/gm), ["## Summary", "## Experience", "## Projects", "## Skills", "## Education", "## Certifications"]);
  assert.match(text, /^# Test Person\n\nEngineer at Acme\nJakarta, Indonesia \| someone@example\.com \| https:\/\/example\.com\n/);
  assert.match(text, /- Did one\n- Did two\n\nTechnologies: Go, Redis/);
  assert.match(text, /Credential ID: ABC-1/);
});

test("bagian yang kosong tidak ditulis", () => {
  assert.equal(resumeMarkdown(empty), "# Test Person\n\nJakarta, Indonesia | someone@example.com\n");
});

test("PDF berukuran A4 dan berjudul", async () => {
  const pdf = await PDFDocument.load(await resumePdf(resume));
  assert.equal(pdf.getTitle(), "Test Person - Resume");
  assert.equal(pdf.getPageCount(), 1);
  assert.deepEqual(Object.values(pdf.getPage(0).getSize()), [595.28, 841.89]);
});

test("PDF tetap jadi untuk isi kosong, huruf yang tidak dikenal, dan kata yang sangat panjang", async () => {
  await resumePdf(empty);
  await resumePdf({ ...resume, name: "Ünïcode 你好 🚀", summary: "x".repeat(900) });
});

test("PDF pindah ke halaman berikutnya saat isinya panjang", async () => {
  const pdf = await PDFDocument.load(await resumePdf({ ...resume, experience: Array(20).fill(resume.experience[0]) }));
  assert.ok(pdf.getPageCount() > 1);
});

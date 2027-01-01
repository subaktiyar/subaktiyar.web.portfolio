import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { monthRange, period, siteUrl } from "./format";
import {
  getCertifications,
  getEducations,
  getExperiences,
  getProfile,
  getProjects,
  getSkillGroups,
} from "./queries";

/** Alamat halaman resume tanpa https://. Di komputer lokal memakai website dari Profile. */
function pageAddress(website: string | null) {
  const local = ["localhost", "127.0.0.1"].includes(new URL(siteUrl).hostname);
  const { host, pathname } = new URL((local && website) || siteUrl);
  return `${host}${pathname.replace(/\/$/, "")}/resume`;
}

/** Satu sumber untuk halaman, cetak, PDF, dan Markdown */
export async function getResume() {
  const [profile, experiences, projects, skills, educations, certifications] = await Promise.all([
    getProfile(),
    getExperiences(),
    getProjects(),
    getSkillGroups(),
    getEducations(),
    getCertifications(),
  ]);
  const current = experiences.find((e) => e.endYear === null);
  return {
    name: profile.fullName,
    address: pageAddress(profile.website),
    role: current ? `${current.role} at ${current.organization}` : "",
    city: profile.city,
    email: profile.email,
    phone: profile.phone,
    links: [
      { label: "Website", url: profile.website },
      { label: "GitHub", url: profile.githubUrl },
      { label: "LinkedIn", url: profile.linkedinUrl },
    ].filter((l): l is { label: string; url: string } => Boolean(l.url)),
    summary: profile.cvSummary,
    experience: experiences.map((e) => ({
      title: `${e.role}, ${e.organization}`,
      period: period(e.startYear, e.endYear, "Present"),
      results: e.results,
      tech: e.techStack.join(", "),
    })),
    projects: projects
      .filter((p) => p.showInCv)
      .map((p) => ({
        title: p.title,
        period: period(p.startYear, p.endYear, "Present"),
        summary: p.summary,
        tech: p.techStack.join(", "),
      })),
    skills: skills.map((s) => `${s.name}: ${s.items.join(", ")}`),
    education: educations.map((e) => ({
      title: [e.degree, e.school].filter(Boolean).join(", "),
      period: period(e.startYear, e.endYear, "Present"),
    })),
    certifications: certifications
      .filter((c) => c.showInCv && !c.expired)
      .map((c) => ({
        title: `${c.name}, ${c.issuer}`,
        period: monthRange(c.issuedOn, c.expiresOn),
        credentialId: c.credentialId,
        url: c.verifyUrl,
      })),
  };
}

export type Resume = Awaited<ReturnType<typeof getResume>>;

const contactLine = (r: Resume) =>
  [r.city, r.email, r.phone, ...r.links.map((l) => l.url)].filter(Boolean).join(" | ");

export function resumeMarkdown(r: Resume) {
  const blocks = [`# ${r.name}`, [r.role, contactLine(r)].filter(Boolean).join("\n")];
  if (r.summary) blocks.push("## Summary", r.summary);
  if (r.experience.length) blocks.push("## Experience");
  for (const e of r.experience) {
    blocks.push(`### ${e.title}`, e.period);
    if (e.results.length) blocks.push(e.results.map((x) => `- ${x}`).join("\n"));
    if (e.tech) blocks.push(`Technologies: ${e.tech}`);
  }
  if (r.projects.length) blocks.push("## Projects");
  for (const p of r.projects) {
    blocks.push(`### ${p.title}`, p.period, p.summary);
    if (p.tech) blocks.push(`Technologies: ${p.tech}`);
  }
  if (r.skills.length) blocks.push("## Skills", r.skills.map((s) => `- ${s}`).join("\n"));
  if (r.education.length) blocks.push("## Education");
  for (const e of r.education) blocks.push(`### ${e.title}`, e.period);
  if (r.certifications.length) blocks.push("## Certifications");
  for (const c of r.certifications) {
    blocks.push(`### ${c.title}`, c.period);
    if (c.credentialId) blocks.push(`Credential ID: ${c.credentialId}`);
    if (c.url) blocks.push(c.url);
  }
  return blocks.join("\n\n") + "\n";
}

// Font bawaan PDF hanya mengenal WinAnsi. Karakter lain diganti "?" supaya PDF tetap jadi.
function encodable(text: string, font: PDFFont) {
  return [...text.replace(/\s+/g, " ")]
    .map((c) => {
      try {
        font.encodeText(c);
        return c;
      } catch {
        return "?";
      }
    })
    .join("");
}

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  let line = "";
  for (let word of encodable(text, font).trim().split(" ")) {
    // Kata yang lebih lebar dari halaman, misalnya link panjang, dipotong
    while (font.widthOfTextAtSize(word, size) > width) {
      let fit = word.length - 1;
      while (font.widthOfTextAtSize(word.slice(0, fit), size) > width) fit--;
      if (line) lines.push(line);
      line = "";
      lines.push(word.slice(0, fit));
      word = word.slice(fit);
    }
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

/** PDF format ATS: A4, satu kolom, hitam putih, teks asli */
export async function resumePdf(r: Resume) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${r.name} - Resume`);
  pdf.setAuthor(r.name);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const [W, H] = [595.28, 841.89];
  const [mx, my] = [48, 38];
  const body = 10;
  const leading = 1.34;
  let page = pdf.addPage([W, H]);
  let y = H - my;

  const need = (h: number) => {
    if (y - h < my) {
      page = pdf.addPage([W, H]);
      y = H - my;
    }
  };
  const write = (text: string, { font = regular, size = body, indent = 0, bullet = false } = {}) => {
    wrap(text, font, size, W - mx * 2 - indent).forEach((line, i) => {
      need(size * leading);
      y -= size * leading;
      const base = y + size * 0.3;
      if (bullet && i === 0) page.drawText("•", { x: mx + 2, y: base, size, font });
      page.drawText(line, { x: mx + indent, y: base, size, font, color: rgb(0, 0, 0) });
    });
  };
  // `keep` menjaga judul tidak tertinggal sendirian di akhir halaman
  const heading = (text: string, keep = 60) => {
    need(keep);
    y -= 10;
    write(text, { font: bold, size: 12 });
    y -= 2;
    page.drawLine({ start: { x: mx, y }, end: { x: W - mx, y }, thickness: 0.75 });
    y -= 4;
  };
  const entry = (title: string, when: string) => {
    need(42);
    write(title, { font: bold });
    write(when);
  };

  write(r.name, { font: bold, size: 20 });
  if (r.role) write(r.role);
  write(contactLine(r));
  if (r.summary) {
    heading("Summary");
    write(r.summary);
  }
  if (r.experience.length) heading("Experience");
  for (const e of r.experience) {
    entry(e.title, e.period);
    for (const x of e.results) write(x, { indent: 13, bullet: true });
    if (e.tech) write(`Technologies: ${e.tech}`);
    y -= 6;
  }
  if (r.projects.length) heading("Projects");
  for (const p of r.projects) {
    entry(p.title, p.period);
    write(p.summary);
    if (p.tech) write(`Technologies: ${p.tech}`);
    y -= 6;
  }
  if (r.skills.length) heading("Skills", 40);
  for (const s of r.skills) write(s);
  if (r.education.length) heading("Education");
  for (const e of r.education) {
    entry(e.title, e.period);
    y -= 6;
  }
  if (r.certifications.length) heading("Certifications");
  for (const c of r.certifications) {
    entry(c.title, c.period);
    if (c.credentialId) write(`Credential ID: ${c.credentialId}`);
    if (c.url) write(c.url);
    y -= 6;
  }
  // Kaki halaman, sama dengan aturan @page saat dicetak
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    const count = `Page ${i + 1} of ${pages.length}`;
    const size = 8;
    p.drawText(encodable(r.address, regular), { x: mx, y: 20, size, font: regular });
    p.drawText(count, { x: W - mx - regular.widthOfTextAtSize(count, size), y: 20, size, font: regular });
  });
  return pdf.save();
}

import { z } from "zod";
import { cities, placeOf } from "./places";

export type FormState = { errors?: Record<string, string>; saved?: number };

const text = z.string().default("").transform((s) => s.replace(/\r\n?/g, "\n").trim());
const required = (message: string) => text.pipe(z.string().min(1, message));
const optional = text.transform((s) => s || null);
const url = optional.pipe(z.url({ protocol: /^https?$/, error: "Use a full link that starts with https://" }).nullable());
const commaList = text.transform((s) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean));
const lineList = text.transform((s) => s.split("\n").map((x) => x.trim()).filter(Boolean));
const order = z.coerce.number("Use a whole number").int("Use a whole number").min(0, "Use 0 or more").max(9999, "Use 9999 or less");

/** Isi ImageUpload: daftar gambar berurutan sebagai JSON */
const images = (max: number) =>
  z
    .string()
    .default("[]")
    .transform((s, ctx) => {
      try {
        return JSON.parse(s) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Choose the images again" });
        return z.NEVER;
      }
    })
    .pipe(
      z
        .array(z.object({ id: z.uuid(), text: z.string().trim().max(300, "Keep each description under 300 characters") }))
        .max(max, `Use ${max} images at most`)
        .refine((list) => new Set(list.map((x) => x.id)).size === list.length, "Each image can only be used once"),
    );
export const MAX_SCREENSHOTS = 12;

const PERIOD = "Write it like 2024 – 2026, 2024 – now, or 2024";
/** "2024 – now" menjadi { start: 2024, end: null } */
function parsePeriod(value: string, ctx: z.RefinementCtx) {
  const match = /^(\d{4})(?:\s*[–—-]\s*(\d{4}|now|present))?$/i.exec(value);
  const start = Number(match?.[1]);
  const end = !match?.[2] ? start : /^\d/.test(match[2]) ? Number(match[2]) : null;
  if (!match || start < 1990 || start > 2100 || (end !== null && (end < start || end > 2100))) {
    ctx.addIssue({ code: "custom", message: PERIOD });
    return z.NEVER;
  }
  return { start, end };
}
const period = text.transform(parsePeriod);

/** "2025-03" menjadi tanggal 1 bulan itu */
function parseMonth(value: string, ctx: z.RefinementCtx) {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match || Number(match[1]) < 1990 || Number(match[1]) > 2100) {
    ctx.addIssue({ code: "custom", message: "Write it like 2025-03" });
    return z.NEVER;
  }
  return new Date(`${value}-01`);
}

export const slugify = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f’']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Slug kosong diisi dari judul */
function withSlug<T extends { slug: string; title: string }>(data: T, ctx: z.RefinementCtx): T {
  const slug = data.slug || slugify(data.title);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    ctx.addIssue({ code: "custom", path: ["slug"], message: "Use lowercase letters, numbers and single dashes" });
    return z.NEVER;
  }
  return { ...data, slug };
}

export const TAGS = ["Tech", "Networking", "Travel", "Life"] as const;
export const CATEGORIES = { platform: "Platform", infra: "Infra / Tools" } as const;
export const STATUSES = { production: "Production", maintained: "Maintained", active: "Active" } as const;
const keys = <K extends string>(o: Record<K, string>) => Object.keys(o) as [K, ...K[]];

export const postSchema = z
  .object({
    title: required("Add a title"),
    summary: required("Add a summary"),
    body: required("Write something first"),
    tag: z.enum(TAGS, "Choose a tag"),
    publishedOn: optional
      .pipe(z.iso.date("Choose a valid date").nullable())
      .transform((d) => (d ? new Date(d) : null)),
    slug: text,
    cover: images(1),
  })
  .transform(withSlug);

export const projectSchema = z
  .object({
    title: required("Add a title"),
    summary: required("Add a summary"),
    details: text,
    techStack: commaList,
    category: z.enum(keys(CATEGORIES), "Choose a group"),
    status: z.enum(keys(STATUSES), "Choose a status"),
    period,
    position: order,
    liveUrl: url,
    repoUrl: url,
    showInCv: z.enum(["yes", "no"], "Choose yes or no").transform((v) => v === "yes"),
    slug: text,
    screenshots: images(MAX_SCREENSHOTS),
  })
  .transform(withSlug)
  .transform(({ period, ...rest }) => ({ ...rest, startYear: period.start, endYear: period.end }));

export const experienceSchema = z
  .object({
    role: required("Add a role"),
    organization: required("Add an organization"),
    results: lineList,
    techStack: commaList,
    period,
    position: order,
  })
  .transform(({ period, ...rest }) => ({ ...rest, startYear: period.start, endYear: period.end }));

export const educationSchema = z
  .object({ school: required("Add a school"), degree: text, period, position: order })
  .transform(({ period, ...rest }) => ({ ...rest, startYear: period.start, endYear: period.end }));

export const certificationSchema = z
  .object({
    name: required("Add a name"),
    issuer: required("Add who issued it"),
    issuedOn: required("Add the month it was issued").transform(parseMonth),
    expiresOn: text.transform((s, ctx) => (s ? parseMonth(s, ctx) : null)),
    credentialId: optional,
    verifyUrl: url,
    showInCv: z.enum(["yes", "no"], "Choose yes or no").transform((v) => v === "yes"),
    position: order,
  })
  .refine((c) => !c.expiresOn || c.expiresOn >= c.issuedOn, {
    path: ["expiresOn"],
    message: "Use a month after it was issued",
  });

const skills = lineList.transform((lines, ctx) => {
  const groups = lines.map((line, i) => {
    const at = line.indexOf(":");
    const items = line.slice(at + 1).split(",").map((x) => x.trim()).filter(Boolean);
    return { name: line.slice(0, Math.max(at, 0)).trim(), items, position: i + 1 };
  });
  if (groups.some((g) => !g.name || !g.items.length)) {
    ctx.addIssue({ code: "custom", message: "Write each line like Web: TypeScript, React" });
    return z.NEVER;
  }
  if (new Set(groups.map((g) => g.name)).size < groups.length) {
    ctx.addIssue({ code: "custom", message: "Each group name can only be used once" });
    return z.NEVER;
  }
  return groups;
});

export const profileSchema = z
  .object({
    headline: required("Add a headline"),
    intro: required("Add an introduction"),
    about: required("Add something about you"),
    skills,
    cvSummary: text,
    website: url,
    githubUrl: url,
    linkedinUrl: url,
    xUrl: url,
    displayName: required("Add a display name"),
    fullName: required("Add your full name"),
    availability: text,
    city: z.enum(cities, "Choose a city"),
    email: text.pipe(z.email("Use a valid email address")),
    phone: optional,
    photo: images(1),
  })
  .transform(({ skills, photo, ...profile }) => ({ skills, photo, profile: { ...profile, timezone: placeOf(profile.city).timeZone } }));

type Parsed<T> = { data: T; errors?: undefined } | { data?: undefined; errors: Record<string, string> };

export function parseForm<S extends z.ZodType>(schema: S, form: FormData): Parsed<z.output<S>> {
  const result = schema.safeParse(Object.fromEntries(form));
  if (result.success) return { data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  return { errors };
}

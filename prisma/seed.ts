// Data awal dari desain. Hanya berjalan di database yang masih kosong.
import { PrismaClient } from "@prisma/client";
import bodies from "./seed-posts.json";

const db = new PrismaClient();

const projects: [string, string, string, string, string][] = [
 ['NetPulse Telemetry','2025 – now','Real-time latency, packet-loss and BGP route telemetry across Jakarta, Singapore and Tokyo.','Astro, TypeScript, PostgreSQL, Go','netpulse'],
 ['Harbor Deploy','2025 – now','Single-binary release orchestrator for zero-downtime blue/green rollouts on plain Linux servers.','Go, Docker, Caddy, SQLite, systemd','harbor-deploy'],
 ['Kertas Editorial','2024 – now','Minimalist personal publishing engine with a quiet reading mode and résumé export.','Astro, React, Prisma, Tailwind CSS','kertas'],
 ['PG Chronicle','2024 – 2026','PostgreSQL backups that prove themselves, with scheduled restore drills to R2 and MinIO.','PostgreSQL, TypeScript, S3 / R2, Docker','pg-chronicle'],
 ['Warp Tunnel Kit','2023 – now','Declarative WireGuard mesh and split-DNS toolkit for homelabs and remote teams.','WireGuard, Linux, CoreDNS, nftables','warp-tunnel-kit']];
const meta: [string, string, string][] = [
  // slug, category, status
  ["netpulse", "platform", "production"],
  ["harbor-deploy", "platform", "active"],
  ["kertas", "platform", "maintained"],
  ["pg-chronicle", "infra", "production"],
  ["warp-tunnel-kit", "infra", "maintained"],
];
const posts: [string, string, string, string][] = [
 ['2026-11-18','18 Nov','Why I Rebuilt My Portfolio with Astro Islands','Shipping near-zero JavaScript for reading, and keeping interactivity exactly where it matters.'],
 ['2026-09-04','4 Sep','Morning Trains to Bandung and a Pocket Notebook','Trading terminal windows for misty valley curves, hot bandrek and diagrams on dot-grid paper.'],
 ['2026-05-22','22 May','A Resilient WireGuard Mesh Across My Homelab','Connecting a quiet mini-PC rack at home to public Singapore edge proxies.'],
 ['2025-11-09','9 Nov','Switching to UUID v7 for Happier B-Tree Indexes','Globally unique identifiers without fragmenting write-heavy primary key pages.'],
 ['2025-07-13','13 Jul','Pour-Over Coffee, Clean Desks and Sunday Resets','Small weekly habits that keep engineering work sustainable.'],
 ['2024-12-02','2 Dec','Late-Night Walks in Yogyakarta on 35mm','Warm streetlamps along Kotabaru, and slowing down to compose one frame at a time.']];
const tags = ["Tech", "Travel", "Networking", "Tech", "Life", "Travel"];
const jobs: [string, string, string, string[], string][] = [
 ['Nusantara Cloud Labs','Senior Platform Engineer','2024 – now',['Architected an Astro and Node.js storefront platform serving 2.4M+ monthly requests, with p95 TTFB under 90 ms.','Designed PostgreSQL 18 partitioning and automated point-in-time backups to object storage.','Built zero-downtime deployment pipelines that cut release lead time by 62%.'],'TypeScript, Astro, PostgreSQL, Go, Docker, Cloudflare'],
 ['Karsa Digital Systems','Full-Stack & Network Engineer','2022 – 2024',['Delivered real-time transaction monitoring with strict role-based audit logging.','Deployed a WireGuard mesh and split-horizon DNS across 14 regional edge nodes with 99.98% uptime.','Standardized CI/CD checks, reducing production regressions by 48%.'],'React, Node.js, PostgreSQL, WireGuard, Linux, Nginx'],
 ['Lintas Teknologi Mandiri','Software Engineer','2021 – 2022',['Built PDF report generation and automated billing exports for enterprise clients.','Refactored legacy templates into component libraries with accessible keyboard navigation.'],'TypeScript, React, Express, PostgreSQL']];

function years(period: string) {
  const [start, end] = period.split(" – ");
  return { startYear: Number(start), endYear: end === "now" ? null : Number(end) };
}
const list = (text: string) => text.split(", ");

async function main() {
  if (await db.profile.count()) {
    console.log("Profile sudah ada, seed dilewati.");
    return;
  }
  await db.$transaction([
    db.profile.create({
      data: {
        displayName: "Bakti",
        fullName: "Subaktiyar",
        headline: "I build calm interfaces and the infrastructure under them.",
        intro:
          "I’m Bakti, a senior platform engineer at Nusantara Cloud Labs in Jakarta. Before that I built dashboards and private networks at Karsa Digital Systems.",
        about: [
          "I spend my days designing and building reliable web software, Linux infrastructure, and quiet, readable digital products from Jakarta.",
          "I care about the seam where systems engineering meets editorial craft: fast server-rendered pages, predictable PostgreSQL schemas, clean network topologies, and interfaces that stay out of your way.",
          "Outside of shipping code, I tinker with self-hosted homelab racks, trace BGP paths for fun, brew pour-over coffee, and travel with a compact camera.",
        ].join("\n\n"),
        availability: "I’m available for select projects.",
        city: "Jakarta, Indonesia",
        email: "hello@bakti.dev",
        website: "https://bakti.dev",
        cvSummary:
          "Software and infrastructure engineer in Jakarta. I build web platforms, private networks and developer tools, with a focus on fast server-rendered pages and predictable PostgreSQL schemas.",
        githubUrl: "https://github.com/bakti",
        linkedinUrl: "https://linkedin.com/in/bakti",
        xUrl: "https://x.com/bakti",
      },
    }),
    db.education.create({
      data: {
        school: "Institut Teknologi Sepuluh Nopember",
        degree: "B.Sc. in Informatics Engineering",
        startYear: 2017,
        endYear: 2021,
        position: 1,
      },
    }),
    db.skillGroup.createMany({
      data: [
        { name: "Web", items: ["TypeScript", "Astro", "React", "Node.js", "Tailwind CSS"], position: 1 },
        { name: "Data", items: ["PostgreSQL", "Prisma ORM", "Cloudflare R2"], position: 2 },
        { name: "Infrastructure", items: ["Go", "Linux", "Docker", "WireGuard", "BGP", "observability"], position: 3 },
      ],
    }),
    db.project.createMany({
      data: projects.map(([title, period, summary, tech, repo], i) => ({
        slug: meta[i][0],
        category: meta[i][1],
        status: meta[i][2],
        title,
        summary,
        techStack: list(tech),
        repoUrl: `https://github.com/bakti/${repo}`,
        showInCv: i < 3,
        position: i + 1,
        ...years(period),
      })),
    }),
    db.experience.createMany({
      data: jobs.map(([organization, role, period, results, tech], i) => ({
        organization,
        role,
        results,
        techStack: list(tech),
        position: i + 1,
        ...years(period),
      })),
    }),
    db.post.createMany({
      data: Object.entries(bodies).map(([slug, body], i) => ({
        slug,
        body,
        title: posts[i][2],
        summary: posts[i][3],
        tag: tags[i],
        publishedOn: new Date(posts[i][0]),
      })),
    }),
  ]);
  console.log("Seed selesai.");
}

main().finally(() => db.$disconnect());

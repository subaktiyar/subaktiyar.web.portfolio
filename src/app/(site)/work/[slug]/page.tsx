import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectRow } from "@/components/project-row";
import { Ruler } from "@/components/ruler";
import { paragraphs, period } from "@/lib/format";
import { STATUSES } from "@/lib/forms";
import { neighbors } from "@/lib/neighbors";
import { getCurrentYear, getProject, getProjects } from "@/lib/queries";
import { mediaUrl } from "@/lib/storage";

// Alamat baru dirender utuh sebelum dijawab, supaya yang tidak ada mendapat kode 404
export const ensureStatic = "navigation";
// Seluruh isi halaman bergantung pada slug, jadi tidak ada kerangka yang bisa tampil lebih dulu
export const instant = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  // Next.js menolak daftar kosong. Tanda ini berakhir di notFound().
  return projects.length ? projects.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata(
  { params }: PageProps<"/work/[slug]">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return { title: "Page not found" };
  const { title, summary: description, screenshots } = project;
  const images = screenshots.slice(0, 1).map(({ media, caption }) => ({ url: mediaUrl(media.storageKey), alt: caption }));
  // Tanpa screenshot, pakai opengraph-image.png milik situs
  const shared = images.length ? images : (await parent).openGraph?.images;
  return { title, description, openGraph: { title, description, images: shared } };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [project, projects, today] = await Promise.all([getProject(slug), getProjects(), getCurrentYear()]);
  if (!project) notFound();

  // Ruler: dari proyek pertama sampai sekarang, tinggi selama proyek ini berjalan
  const first = Math.min(...projects.map((p) => p.startYear), project.startYear);
  const now = Math.max(today, first + 1, project.startYear + 0.1);
  const at = (year: number) => Math.min((year - first) / (now - first), 1);
  const from = at(project.startYear);
  const to = project.endYear === null ? 1 : at(project.endYear + 1);
  const years = Math.ceil(now - first);
  const step = Math.ceil(years / 6);
  const nearby = neighbors(projects, slug);
  const facts = [
    ["Period", period(project.startYear, project.endYear)],
    ["Status", STATUSES[project.status as keyof typeof STATUSES]],
    ["Built with", project.techStack.join(", ")],
  ].filter(([, value]) => value);
  return (
    <main>
      <article>
        <div className="col">
          <h1>{project.title}</h1>
          <p className="lead">{project.summary}</p>
          {(project.liveUrl || project.repoUrl) && (
            <p className="contact">
              {project.liveUrl && <a href={project.liveUrl}>Open the site</a>}
              {project.repoUrl && <a href={project.repoUrl}>View the source</a>}
            </p>
          )}
        </div>
        <Ruler
          label={
            project.endYear === null
              ? `In progress since ${project.startYear}`
              : `Ran from ${project.startYear} to ${project.endYear}`
          }
          height={(p) => (p >= from - 1e-9 && p <= to + 1e-9 ? 72 : 14)}
          marks={[to]}
          flag={{ at: to, text: project.endYear === null ? "Now" : `Ended ${project.endYear}` }}
          labels={Array.from({ length: Math.ceil(years / step) }, (_, i) => first + i * step).map((year) => ({
            at: at(year),
            text: String(year),
          }))}
        />
        {project.details && (
          <section className="col prose">
            {paragraphs(project.details).map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </section>
        )}
        <section className="col">
          <h2>At a glance</h2>
          {facts.map(([name, value]) => (
            <div className="row" key={name}>
              <h3>{name}</h3>
              <p>{value}</p>
            </div>
          ))}
        </section>
        {project.screenshots.length > 0 && (
          <section className="col shots">
            <h2>Screenshots</h2>
            {project.screenshots.map(({ id, media, caption }) => (
              <figure key={id}>
                <Image
                  src={mediaUrl(media.storageKey)}
                  width={media.width ?? 1}
                  height={media.height ?? 1}
                  alt={caption ? "" : `Screenshot of ${project.title}`}
                  sizes="(max-width: 720px) 100vw, 680px"
                />
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            ))}
          </section>
        )}
      </article>
      {nearby.length > 0 && (
        <section className="col">
          <h2>Other projects</h2>
          {nearby.map((p) => (
            <ProjectRow key={p.id} project={p} />
          ))}
          <Link href="/work#projects">All projects</Link>
        </section>
      )}
    </main>
  );
}

import Link from "next/link";
import { DayRuler } from "@/components/day-ruler";
import { PostRow } from "@/components/post-row";
import { ProjectRow } from "@/components/project-row";
import { getExperiences, getProfile, getProjects, getPublishedPosts } from "@/lib/queries";

/** Menebalkan nama perusahaan yang disebut di paragraf */
function emphasize(text: string, names: string[]) {
  const found = names.filter((n) => text.includes(n)).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!found.length) return text;
  return text
    .split(new RegExp(`(${found.join("|")})`))
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

export default async function Home() {
  const [profile, projects, posts, experiences] = await Promise.all([
    getProfile(),
    getProjects(),
    getPublishedPosts(),
    getExperiences(),
  ]);
  return (
    <main>
      <div className="col">
        <h1>{profile.headline}</h1>
        <p className="lead">{emphasize(profile.intro, experiences.map((e) => e.organization))}</p>
        <p className="lead" style={{ marginTop: 20 }}>
          {profile.availability} Write to me at <a href={`mailto:${profile.email}`}>{profile.email}</a>.
        </p>
      </div>
      <DayRuler weather />
      {projects.length > 0 && (
        <section className="col">
          <h2>Projects</h2>
          {projects.slice(0, 4).map((p) => (
            <ProjectRow key={p.id} project={p} />
          ))}
          <Link href="/work#projects">All projects</Link>
        </section>
      )}
      {posts.length > 0 && (
        <section className="col">
          <h2>Writing</h2>
          {posts.slice(0, 3).map((p) => (
            <PostRow key={p.slug} post={p} withYear />
          ))}
          <Link href="/blog">All posts</Link>
        </section>
      )}
    </main>
  );
}

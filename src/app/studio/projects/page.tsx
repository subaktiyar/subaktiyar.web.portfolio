import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Item } from "@/components/studio/item";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { period } from "@/lib/format";
import { STATUSES } from "@/lib/forms";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: "Projects" };

async function Projects() {
  await requireOwner();
  const projects = await getDb().project.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  return (
    <>
      <div className="bar">
        <h1>Projects</h1>
        <Link className="btn main" href="/studio/projects/new">
          New project
        </Link>
      </div>
      {projects.length === 0 && <p>No projects yet. Add one with New project.</p>}
      {projects.map((p) => (
        <Item
          key={p.id}
          href={`/studio/projects/${p.id}`}
          title={p.title}
          summary={p.summary}
          note={STATUSES[p.status as keyof typeof STATUSES]}
          when={period(p.startYear, p.endYear)}
        />
      ))}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Projects />
    </Suspense>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Item } from "@/components/studio/item";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { period } from "@/lib/format";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: "Experience" };

async function Experience() {
  await requireOwner();
  const jobs = await getDb().experience.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  return (
    <>
      <div className="bar">
        <h1>Experience</h1>
        <Link className="btn main" href="/studio/experience/new">
          New role
        </Link>
      </div>
      {jobs.length === 0 && <p>No roles yet. Add one with New role.</p>}
      {jobs.map((j) => (
        <Item
          key={j.id}
          href={`/studio/experience/${j.id}`}
          title={j.organization}
          summary={j.role}
          when={period(j.startYear, j.endYear)}
        />
      ))}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Experience />
    </Suspense>
  );
}

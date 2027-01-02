import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Item } from "@/components/studio/item";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { period } from "@/lib/format";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: "Education" };

async function Education() {
  await requireOwner();
  const schools = await getDb().education.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  return (
    <>
      <div className="bar">
        <h1>Education</h1>
        <Link className="btn main" href="/studio/education/new">
          New school
        </Link>
      </div>
      {schools.length === 0 && <p>No schools yet. Add one with New school.</p>}
      {schools.map((s) => (
        <Item
          key={s.id}
          href={`/studio/education/${s.id}`}
          title={s.school}
          summary={s.degree}
          when={period(s.startYear, s.endYear)}
        />
      ))}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Education />
    </Suspense>
  );
}

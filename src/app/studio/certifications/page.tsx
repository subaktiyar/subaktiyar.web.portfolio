import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Item } from "@/components/studio/item";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { isExpired, monthRange } from "@/lib/format";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: "Certifications" };

async function Certifications() {
  await requireOwner();
  const certifications = await getDb().certification.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  return (
    <>
      <div className="bar">
        <h1>Certifications</h1>
        <Link className="btn main" href="/studio/certifications/new">
          New certification
        </Link>
      </div>
      {certifications.length === 0 && <p>No certifications yet. Add one with New certification.</p>}
      {certifications.map((c) => (
        <Item
          key={c.id}
          href={`/studio/certifications/${c.id}`}
          title={c.name}
          summary={c.issuer}
          note={isExpired(c.expiresOn) ? "Expired" : c.showInCv ? "In resume" : ""}
          when={monthRange(c.issuedOn, c.expiresOn)}
        />
      ))}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Certifications />
    </Suspense>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Item } from "@/components/studio/item";
import { Loading } from "@/components/studio/loading";
import { getDb } from "@/lib/db";
import { shortDate } from "@/lib/format";
import { requireOwner } from "@/lib/session";

export const metadata: Metadata = { title: { absolute: "Posts · Studio" } };

async function Posts() {
  await requireOwner();
  const posts = await getDb().post.findMany({
    orderBy: [{ publishedOn: { sort: "desc", nulls: "first" } }, { id: "desc" }],
    select: { id: true, title: true, summary: true, tag: true, publishedOn: true },
  });
  return (
    <>
      <div className="bar">
        <h1>Posts</h1>
        <Link className="btn main" href="/studio/posts/new">
          New post
        </Link>
      </div>
      {posts.length === 0 && <p>No posts yet. Your first draft starts with New post.</p>}
      {posts.map((p) => (
        <Item
          key={p.id}
          href={`/studio/posts/${p.id}`}
          title={p.title}
          summary={p.summary}
          note={p.tag}
          when={p.publishedOn ? `${shortDate(p.publishedOn)} ${p.publishedOn.getUTCFullYear()}` : "Draft"}
        />
      ))}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Posts />
    </Suspense>
  );
}

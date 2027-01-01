import type { Metadata } from "next";
import { PostRow } from "@/components/post-row";
import { Ruler } from "@/components/ruler";
import { getPublishedPosts } from "@/lib/queries";

export const metadata: Metadata = { title: "Blog" };

export default async function Blog() {
  const posts = await getPublishedPosts();
  const byYear = [...Map.groupBy(posts, (p) => p.publishedOn.getUTCFullYear())];
  const years = byYear.map(([year]) => year);
  const first = Math.min(...years);
  const span = Math.max(...years) + 1 - first;
  const start = Date.UTC(first, 0, 1);
  const end = Date.UTC(first + span, 0, 1);
  return (
    <main>
      <div className="col">
        <h1>Notes on systems, trains and slow weekends.</h1>
        <p className="lead">
          {posts.length > 0
            ? "I write when something is worth keeping. Each tall line below is one post."
            : "Nothing published yet."}
        </p>
      </div>
      {posts.length > 0 && (
        <Ruler
          label={`${posts.length} posts placed on a timeline from ${first} to ${first + span - 1}`}
          height={() => 14}
          marks={posts.map((p) => (p.publishedOn.getTime() - start) / (end - start))}
          notes={posts.map((p) => ({ at: (p.publishedOn.getTime() - start) / (end - start), text: p.title }))}
          labels={Array.from({ length: span }, (_, i) => ({ at: i / span, text: String(first + i) }))}
        />
      )}
      {byYear.map(([year, list]) => (
        <section className="col" key={year}>
          <h2>{year}</h2>
          {list.map((p) => (
            <PostRow key={p.slug} post={p} />
          ))}
        </section>
      ))}
    </main>
  );
}

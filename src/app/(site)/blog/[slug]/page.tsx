import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostRow } from "@/components/post-row";
import { Ruler } from "@/components/ruler";
import { isoDate, longDate, paragraphs, shortDate } from "@/lib/format";
import { neighbors } from "@/lib/neighbors";
import { getPublishedPost, getPublishedPosts } from "@/lib/queries";
import { mediaUrl } from "@/lib/storage";

// Alamat baru dirender utuh sebelum dijawab, supaya yang tidak ada mendapat kode 404
export const ensureStatic = "navigation";
// Seluruh isi halaman bergantung pada slug, jadi tidak ada kerangka yang bisa tampil lebih dulu
export const instant = false;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  // Next.js menolak daftar kosong. Tanda ini berakhir di notFound().
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata(
  { params }: PageProps<"/blog/[slug]">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const post = await getPublishedPost((await params).slug);
  if (!post) return { title: "Page not found" };
  const { title, summary: description, cover } = post;
  return {
    title,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.publishedOn?.toISOString(),
      // Tanpa cover, pakai opengraph-image.png milik situs
      images: cover ? [{ url: mediaUrl(cover.storageKey), alt: cover.alt }] : (await parent).openGraph?.images,
    },
  };
}

/** Posisi tanggal di dalam tahunnya, 0 sampai 1 */
function yearPosition(date: Date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return (date.getTime() - start) / (Date.UTC(date.getUTCFullYear() + 1, 0, 1) - start);
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPublishedPost(slug), getPublishedPosts()]);
  if (!post?.publishedOn) notFound();

  const date = post.publishedOn;
  const year = date.getUTCFullYear();
  const at = yearPosition(date);
  const months = Array.from({ length: 12 }, (_, m) => yearPosition(new Date(Date.UTC(year, m, 1))));
  const nearby = neighbors(posts, slug);
  return (
    <main>
      <article>
        <div className="col">
          <h1>{post.title}</h1>
          <p className="lead">{post.summary}</p>
          <p className="contact">
            <time dateTime={isoDate(date)}>{longDate(date)}</time>
            <span>{post.tag}</span>
          </p>
        </div>
        <Ruler
          label={`Published on ${longDate(date)}, marked on a calendar of ${year}`}
          height={() => 14}
          steps={months}
          marks={[at]}
          flag={{ at, text: shortDate(date) }}
          labels={[
            { at: 0, text: "Jan" },
            { at: months[3], text: "Apr" },
            { at: months[6], text: "Jul" },
            { at: months[9], text: "Oct" },
            { at: 1, text: String(year) },
          ]}
        />
        <section className="col prose">
          {post.cover?.width && post.cover.height && (
            <Image
              className="cover"
              src={mediaUrl(post.cover.storageKey)}
              width={post.cover.width}
              height={post.cover.height}
              alt={post.cover.alt}
              sizes="(max-width: 720px) 100vw, 680px"
            />
          )}
          {paragraphs(post.body).map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </section>
      </article>
      {nearby.length > 0 && (
        <section className="col">
          <h2>Keep reading</h2>
          {nearby.map((p) => (
            <PostRow key={p.slug} post={p} withYear />
          ))}
          <Link href="/blog">All posts</Link>
        </section>
      )}
    </main>
  );
}

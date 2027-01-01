import Link from "next/link";
import { isoDate, shortDate } from "@/lib/format";

type Props = { post: { slug: string; title: string; summary: string; publishedOn: Date }; withYear?: boolean };

export function PostRow({ post, withYear = false }: Props) {
  return (
    <article className="row">
      <h3>
        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
      </h3>
      <time dateTime={isoDate(post.publishedOn)}>
        {shortDate(post.publishedOn)}
        {withYear && ` ${post.publishedOn.getUTCFullYear()}`}
      </time>
      <p>{post.summary}</p>
    </article>
  );
}

import Link from "next/link";

type Props = { href: string; title: string; summary: string; note?: string; when: string };

export function Item({ href, title, summary, note, when }: Props) {
  return (
    <div className="item">
      <div>
        <h2>
          <Link href={href}>{title}</Link>
        </h2>
        <p>{summary}</p>
      </div>
      <span className="opt">{note}</span>
      <span>{when}</span>
      <Link className="opt" href={href} aria-label={`Edit ${title}`}>
        Edit
      </Link>
    </div>
  );
}

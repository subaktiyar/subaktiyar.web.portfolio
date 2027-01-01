import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <div className="col">
        <h1>This page isn’t here.</h1>
        <p className="lead">
          It may have moved. Try the <Link href="/blog">blog</Link> or the <Link href="/work">work</Link> page.
        </p>
      </div>
    </main>
  );
}

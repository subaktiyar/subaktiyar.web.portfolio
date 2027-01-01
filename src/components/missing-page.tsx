import Link from "next/link";

/** Isi halaman 404. Angkanya digambar dari garis seperti penggaris, lihat .lost di globals.css. */
export function MissingPage() {
  return (
    <main>
      <div className="col lost">
        <p className="number" aria-hidden="true">
          <span>4</span>
          <span>0</span>
          <span>4</span>
        </p>
        <h1>This page isn’t here.</h1>
        <p className="lead">
          It may have moved, or it never existed. Head back <Link href="/">home</Link>, or try the <Link href="/blog">blog</Link> or{" "}
          <Link href="/work">work</Link>.
        </p>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <>
      <div className="bar">
        <h1>This entry isn’t here.</h1>
      </div>
      <p className="lead">
        It may have been deleted. Go back to <Link href="/studio">posts</Link>.
      </p>
    </>
  );
}

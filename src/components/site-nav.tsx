"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  ["/", "Home"],
  ["/about", "About"],
  ["/blog", "Blog"],
  ["/work", "Work"],
] as const;

export function SiteNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      {pages.map(([href, name]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : path.startsWith(`${href}/`) ? true : undefined}>
          {name}
        </Link>
      ))}
    </nav>
  );
}

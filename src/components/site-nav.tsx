"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

const pages = [
  ["/", "Home"],
  ["/about", "About"],
  ["/blog", "Blog"],
  ["/work", "Work"],
] as const;

export function SiteNav() {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  const last = useRef<DOMRect>(null);

  // Garis bawah selalu digambar CSS. Di sini hanya digeser dari menu sebelumnya.
  useLayoutEffect(() => {
    const link = nav.current?.querySelector("[aria-current]");
    const to = link?.getBoundingClientRect() ?? null;
    const from = last.current;
    last.current = to;
    if (!link || !to || !from || from.left === to.left || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    link.animate(
      { transform: [`translateX(${from.left - to.left}px) scaleX(${from.width / to.width})`, "none"] },
      { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)", pseudoElement: "::after" },
    );
  }, [path]);

  return (
    <nav ref={nav} aria-label="Main">
      {pages.map(([href, name]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : path.startsWith(`${href}/`) ? true : undefined}>
          {name}
        </Link>
      ))}
    </nav>
  );
}

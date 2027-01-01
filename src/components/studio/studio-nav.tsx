"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  ["/studio", "Posts"],
  ["/studio/projects", "Projects"],
  ["/studio/experience", "Experience"],
  ["/studio/profile", "Profile"],
] as const;

export function StudioTabs({ path }: { path?: string }) {
  const current = tabs.findLast(([href]) => path?.startsWith(href))?.[0];
  return tabs.map(([href, name]) => (
    <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>
      {name}
    </Link>
  ));
}

export function StudioNav() {
  return <StudioTabs path={usePathname()} />;
}

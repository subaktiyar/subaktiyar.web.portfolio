"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";

const tabs: [href: string, name: string, icon: IconName][] = [
  ["/studio", "Posts", "posts"],
  ["/studio/projects", "Projects", "projects"],
  ["/studio/experience", "Experience", "experience"],
  ["/studio/education", "Education", "education"],
  ["/studio/certifications", "Certifications", "certifications"],
  ["/studio/profile", "Profile", "profile"],
];

export function StudioTabs({ path }: { path?: string }) {
  const current = tabs.findLast(([href]) => path?.startsWith(href))?.[0];
  return tabs.map(([href, name, icon]) => (
    <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>
      <Icon name={icon} />
      {name}
    </Link>
  ));
}

export function StudioNav() {
  return <StudioTabs path={usePathname()} />;
}

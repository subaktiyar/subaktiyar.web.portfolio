import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/actions/auth";
import { Icon } from "@/components/icon";
import { StudioNav, StudioTabs } from "@/components/studio/studio-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: { default: "Studio", template: "%s · Studio" },
  robots: { index: false },
};

// Kerangka saja, tanpa data. Setiap halaman memeriksa pemilik sendiri lewat requireOwner().
export default function StudioLayout({ children }: LayoutProps<"/studio">) {
  return (
    <div className="studio">
      <aside>
        <div className="brand">
          <Link className="name" href="/studio">
            Studio
          </Link>
          <ThemeToggle />
        </div>
        <nav aria-label="Studio">
          <Suspense fallback={<StudioTabs />}>
            <StudioNav />
          </Suspense>
        </nav>
        <div className="foot">
          <Link href="/" title="View site">
            <Icon name="external" />
            <span>View site</span>
          </Link>
          <form action={signOut}>
            <button title="Sign out">
              <Icon name="signOut" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>
      <main className="desk">{children}</main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/actions/auth";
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
        <Link className="name" href="/studio">
          Studio
        </Link>
        <Suspense fallback={<StudioTabs />}>
          <StudioNav />
        </Suspense>
        <Link className="site" href="/">
          View site
        </Link>
        <ThemeToggle />
        <form action={signOut}>
          <button>Sign out</button>
        </form>
      </aside>
      <main className="desk">
        {children}
      </main>
    </div>
  );
}

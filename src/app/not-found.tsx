import type { Metadata } from "next";
import { MissingPage } from "@/components/missing-page";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "Page not found" };

/** Untuk alamat yang tidak cocok dengan rute mana pun */
export default function NotFound() {
  return (
    <SiteShell>
      <MissingPage />
    </SiteShell>
  );
}

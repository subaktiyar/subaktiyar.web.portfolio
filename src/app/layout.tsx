import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { siteUrl } from "@/lib/format";
import { getProfile } from "@/lib/queries";
import "./globals.css";

const sans = Schibsted_Grotesk({ variable: "--font-sans", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const { displayName, headline } = await getProfile();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: displayName, template: `%s · ${displayName}` }, description: headline,
  };
}

// Dijalankan sebelum halaman digambar, supaya tema gelap tidak berkedip
const themeScript = `try{if(localStorage.theme==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={sans.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}

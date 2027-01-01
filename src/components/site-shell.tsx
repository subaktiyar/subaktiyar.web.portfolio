import Image from "next/image";
import Link from "next/link";
import avatar from "@/assets/avatar.png";
import { PeekHeader } from "./peek-header";
import { SiteNav } from "./site-nav";
import { Sky } from "./sky";
import { ThemeToggle } from "./theme-toggle";
import { WeatherCredit } from "./weather-credit";
import { getHere, getProfile } from "@/lib/queries";

/** Langit, header, dan footer untuk semua halaman publik */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [profile, here] = await Promise.all([getProfile(), getHere()]);
  return (
    <>
      <Sky {...here} />
      <div className="page">
        <PeekHeader>
          <Link className="name" href="/">
            <Image src={avatar} alt="" width={36} height={36} loading="eager" />
            {profile.displayName}
          </Link>
          <SiteNav />
        </PeekHeader>
        {children}
        <footer className="col">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          {profile.githubUrl && <a href={profile.githubUrl}>GitHub</a>}
          {profile.linkedinUrl && <a href={profile.linkedinUrl}>LinkedIn</a>}
          {profile.xUrl && <a href={profile.xUrl}>X</a>}
          <ThemeToggle />
          <WeatherCredit />
        </footer>
      </div>
    </>
  );
}

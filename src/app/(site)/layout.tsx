import Image from "next/image";
import Link from "next/link";
import avatar from "@/assets/avatar.png";
import { PeekHeader } from "@/components/peek-header";
import { SiteNav } from "@/components/site-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { getProfile } from "@/lib/queries";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  return (
    <>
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
      </footer>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signInWithGoogle, signInWithPasscode } from "@/actions/auth";
import { DayRuler } from "@/components/day-ruler";
import { PasskeySignIn } from "@/components/studio/passkeys";
import { devLoginEnabled, googleEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

async function LoginError({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <p className="notice" role="alert">
      {error === "passcode" ? "That passcode is not correct." : "That account can’t open the studio."}
    </p>
  );
}

export default function Login({ searchParams }: PageProps<"/login">) {
  return (
    <main className="login">
      <div className="box">
        <h1>Sign in to the studio</h1>
        <p>Only the owner’s account can open this.</p>
        <Suspense>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <form action={signInWithGoogle}>
          <button className="btn main" disabled={!googleEnabled}>
            {googleEnabled ? "Continue with Google" : "Google sign-in isn’t set up yet"}
          </button>
        </form>
        <PasskeySignIn />
        {devLoginEnabled && (
          <form action={signInWithPasscode} className="dev">
            <input className="f" type="password" name="passcode" aria-label="Local passcode" placeholder="Local passcode" required />
            <button className="btn">Sign in locally</button>
          </form>
        )}
        <p style={{ margin: "20px 0 0" }}>
          <Link href="/">Back to the site</Link>
        </p>
      </div>
      <DayRuler />
    </main>
  );
}

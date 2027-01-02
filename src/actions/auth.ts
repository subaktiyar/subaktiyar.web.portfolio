"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, googleEnabled } from "@/lib/auth";

export async function signInWithGoogle() {
  if (!googleEnabled) redirect("/login");
  const { url } = await getAuth().api.signInSocial({
    body: { provider: "google", callbackURL: "/studio", errorCallbackURL: "/login" },
    headers: await headers(),
  });
  redirect(url ?? "/login?error=google");
}

export async function signInWithPasscode(form: FormData) {
  try {
    await getAuth().api.devLogin({ body: { passcode: String(form.get("passcode") ?? "") }, headers: await headers() });
  } catch {
    redirect("/login?error=passcode");
  }
  redirect("/studio");
}

export async function signOut() {
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/login");
}

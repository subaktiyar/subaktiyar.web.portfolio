import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, isOwner } from "./auth";

/** Panggil di setiap halaman studio dan di baris pertama setiap Server Action. */
export const requireOwner = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !isOwner(session.user.email)) redirect("/login");
  return session.user;
});

import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, isOwner } from "./auth";

/** Panggil di setiap halaman studio dan di baris pertama setiap Server Action. */
export const requireOwner = cache(async () => {
  const requestHeaders = await headers(); // dibaca sebelum getAuth(), yang tidak boleh berjalan saat prerender
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session || !isOwner(session.user.email)) redirect("/login");
  return session.user;
});

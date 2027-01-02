import "server-only";
import { timingSafeEqual } from "node:crypto";
import { passkey } from "@better-auth/passkey";
import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { nextCookies } from "better-auth/next-js";
import { Pool } from "pg";
import { cache } from "react";
import { z } from "zod";

const ownerEmail = (process.env.OWNER_EMAIL ?? "").trim().toLowerCase();
export const isOwner = (email: string) => ownerEmail !== "" && email.toLowerCase() === ownerEmail;

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, STUDIO_DEV_PASSCODE } = process.env;
export const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
export const devLoginEnabled = process.env.NODE_ENV === "development" && Boolean(STUDIO_DEV_PASSCODE);

function samePasscode(input: string) {
  const a = Buffer.from(input);
  const b = Buffer.from(STUDIO_DEV_PASSCODE ?? "");
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

/** Login passcode untuk pengembangan. Menolak bekerja di luar `next dev`. */
const devLogin = {
  id: "dev-login",
  endpoints: {
    devLogin: createAuthEndpoint(
      "/dev-login",
      { method: "POST", body: z.object({ passcode: z.string() }) },
      async (ctx) => {
        if (!devLoginEnabled || !ownerEmail || !samePasscode(ctx.body.passcode)) {
          throw new APIError("UNAUTHORIZED", { message: "Wrong passcode" });
        }
        const users = ctx.context.internalAdapter;
        const user =
          (await users.findUserByEmail(ownerEmail))?.user ??
          (await users.createUser({ email: ownerEmail, name: "Owner", emailVerified: true }, { method: "email-password" }));
        await setSessionCookie(ctx, { session: await users.createSession(user.id), user });
        return ctx.json({ ok: true });
      },
    ),
  },
} satisfies BetterAuthPlugin;

/** Dibuat per request, dengan alasan yang sama seperti getDb() */
export const getAuth = cache(() =>
  betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: new Pool({
      connectionString: process.env.DATABASE_URL,
      options: "-c search_path=auth",
      maxUses: 1, // lihat getDb()
    }),
    advanced: { database: { generateId: "uuid" } },
    socialProviders: googleEnabled
      ? { google: { clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET! } }
      : {},
    onAPIError: { errorURL: "/login" },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (!isOwner(user.email)) throw new APIError("FORBIDDEN", { message: "Not the owner" });
            return { data: user };
          },
        },
      },
    },
    plugins: [passkey({ rpName: "Studio" }), devLogin, nextCookies()],
  }),
);

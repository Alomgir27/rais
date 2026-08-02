import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe NextAuth config shared between the full server config
 * (`lib/auth.ts`, which adds the Prisma adapter + Credentials provider)
 * and `middleware.ts` (which runs on the Edge runtime and cannot load
 * Prisma or bcrypt).
 */
export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/account/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isLoggedIn = Boolean(auth?.user);
      const role = auth?.user?.role;

      if (pathname.startsWith("/admin")) {
        return role === "ADMIN";
      }

      if (
        pathname.startsWith("/account") &&
        !pathname.startsWith("/account/login") &&
        !pathname.startsWith("/account/register")
      ) {
        return isLoggedIn;
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role?: string }).role ?? "USER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as "USER" | "ADMIN") ?? "USER";
      }
      return session;
    },
  },
};

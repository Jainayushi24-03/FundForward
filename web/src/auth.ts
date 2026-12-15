import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./lib/prisma";

const adapter = PrismaAdapter(prisma);

export const { handlers, auth, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "database" },
  adapter: {
    ...adapter,
    async getSessionAndUser(token) {
      const record = await prisma.session.findUnique({
        where: { sessionToken: token },
        include: {
          user: { select: {
            id: true, email: true, name: true, image: true, emailVerified: true, status: true,
          } },
        },
      });
      if (!record || record.user.status !== "ACTIVE") return null;
      const { user, ...session } = record;
      return { user, session };
    },
  },
  callbacks: {
    async signIn({ profile }) {
      if (!profile?.email || profile.email_verified !== true) return false;
      const user = await prisma.user.findUnique({
        where: { email: profile.email }, select: { status: true },
      });
      return !user || user.status === "ACTIVE";
    },
    session({ session, user }) {
      const { id, name, email, image } = user;
      return { expires: session.expires, user: { id, name, email, image } };
    },
  },
});

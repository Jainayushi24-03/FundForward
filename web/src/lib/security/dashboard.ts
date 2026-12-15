import { notFound, redirect } from "next/navigation";
import { auth } from "../../auth";
import { prisma } from "../prisma";
import type { UserRole } from "../../generated/prisma/enums";
import { canAccess } from "./access";

export async function requireRole(role: UserRole) {
  const session = await auth();
  if (!session?.user?.id) redirect("/api/auth/signin");
  const user = await prisma.user.findUnique({
    where: { id: session.user.id }, select: { id: true, role: true, status: true },
  });
  if (!user || !canAccess(user, role)) notFound();
  return user;
}

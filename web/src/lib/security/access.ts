import type { UserRole } from "../../generated/prisma/enums";

export function canAccess(user: {role: UserRole; status: string} | null, role: UserRole) {
  return user?.status === "ACTIVE" && user.role === role;
}

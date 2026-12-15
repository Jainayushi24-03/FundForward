import { requireRole } from "../../../lib/security/dashboard";

export default async function AdminDashboard() {
  await requireRole("ADMIN");
  return <main><h1>Admin dashboard</h1></main>;
}

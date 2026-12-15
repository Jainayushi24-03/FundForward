import { requireRole } from "../../../lib/security/dashboard";

export default async function DonorDashboard() {
  await requireRole("DONOR");
  return <main><h1>Donor dashboard</h1></main>;
}

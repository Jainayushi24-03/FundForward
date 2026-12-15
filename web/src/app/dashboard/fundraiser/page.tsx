import { requireRole } from "../../../lib/security/dashboard";

export default async function FundraiserDashboard() {
  await requireRole("FUNDRAISER");
  return <main><h1>Fundraiser dashboard</h1></main>;
}

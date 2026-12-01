import { DashboardView } from "@/features/dashboard/DashboardView";
import { getDataSources } from "@/server/datasources";

export default async function DashboardPage() {
  const sources = getDataSources();
  const [segments, lots] = await Promise.all([sources.traffic.listSegments(), sources.parking.listLots()]);
  return <DashboardView segments={segments} lots={lots} />;
}

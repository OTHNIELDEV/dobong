import type { Metadata } from "next";

import { TrafficView } from "@/features/traffic/TrafficView";
import { getDataSources } from "@/server/datasources";

export const metadata: Metadata = { title: "교통 분석·예측" };

export default async function TrafficPage() {
  const segments = await getDataSources().traffic.listSegments();
  return <TrafficView segments={segments} />;
}

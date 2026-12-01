import type { Metadata } from "next";

import { ParkingView } from "@/features/parking/ParkingView";
import { getDataSources } from "@/server/datasources";

export const metadata: Metadata = { title: "주차 수요 예측" };

export default async function ParkingPage() {
  const source = getDataSources().parking;
  const [lots, dongs, shares] = await Promise.all([source.listLots(), source.listDongs(), source.listShareCandidates()]);
  return <ParkingView lots={lots} dongs={dongs} shares={shares} />;
}

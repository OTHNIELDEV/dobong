import type { Metadata } from "next";

import { PublicValueView } from "@/features/public-value/PublicValueView";

export const metadata: Metadata = { title: "공공성·데이터" };

export default function PublicValuePage() {
  return <PublicValueView />;
}

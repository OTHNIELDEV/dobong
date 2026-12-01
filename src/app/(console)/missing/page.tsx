import type { Metadata } from "next";

import { MissingView } from "@/features/missing/MissingView";

export const metadata: Metadata = { title: "실종자 탐색" };

export default function MissingPage() {
  return <MissingView />;
}

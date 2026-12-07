import type { Metadata } from "next";
import { ManualView } from "../../../components/manual-view";

export const metadata: Metadata = { title: "Manual do sistema" };

export default function ManualPage() {
  return <ManualView />;
}

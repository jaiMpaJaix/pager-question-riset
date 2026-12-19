import type { Metadata } from "next";
import { ThankYouView } from "@/components/ThankYouView";

export const metadata: Metadata = {
  title: "Terima Kasih | PAGER Riset Pasar",
};

export default function ThankYouPage() {
  return <ThankYouView />;
}

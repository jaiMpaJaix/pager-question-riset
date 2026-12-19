import type { Metadata } from "next";
import { AdminFeedbackClient } from "@/components/AdminFeedbackClient";

export const metadata: Metadata = {
  title: "Masukan Kualitatif | Admin PAGER",
};

export default function AdminFeedbackPage() {
  return <AdminFeedbackClient />;
}

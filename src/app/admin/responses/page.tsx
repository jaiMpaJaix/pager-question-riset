import type { Metadata } from "next";
import { AdminResponsesClient } from "@/components/AdminResponsesClient";

export const metadata: Metadata = {
  title: "Data Responden | Admin PAGER",
};

export default function AdminResponsesPage() {
  return <AdminResponsesClient />;
}

import type { Metadata } from "next";
import { AdminOverviewClient } from "@/components/AdminOverviewClient";

export const metadata: Metadata = {
  title: "Ringkasan & Grafik | Admin PAGER",
};

export default function AdminDashboardPage() {
  return <AdminOverviewClient />;
}

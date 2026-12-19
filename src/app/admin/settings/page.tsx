import type { Metadata } from "next";
import { AdminSettingsClient } from "@/components/AdminSettingsClient";

export const metadata: Metadata = {
  title: "Halaman Utama & Target | Admin PAGER",
};

export default function AdminSettingsPage() {
  return <AdminSettingsClient />;
}

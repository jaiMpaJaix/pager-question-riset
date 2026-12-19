import type { Metadata } from "next";
import { AdminQuestionsClient } from "@/components/AdminQuestionsClient";

export const metadata: Metadata = {
  title: "Kelola Soal (19) | Admin PAGER",
};

export default function AdminQuestionsPage() {
  return <AdminQuestionsClient />;
}

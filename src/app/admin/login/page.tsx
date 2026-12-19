import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const metadata: Metadata = {
  title: "Login Admin | PAGER Survey Dashboard",
};

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center p-4">
          <div className="pixel-card px-5 py-4 font-pixel text-sm">
            Memuat halaman login...
          </div>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}

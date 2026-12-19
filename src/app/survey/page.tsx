import type { Metadata } from "next";
import { SurveyWizard } from "@/components/SurveyWizard";
import { getSurveySiteConfig } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Isi Survei | PAGER Riset Pasar",
};

export default async function SurveyPage() {
  const config = await getSurveySiteConfig();
  return (
    <SurveyWizard
      questions={config.questions}
      aiContext={config.aiContext}
      consentStatement={config.landing.consentStatement}
    />
  );
}

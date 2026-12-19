import { LandingConsentFlow } from "@/components/LandingConsentFlow";
import { getSurveySiteConfig } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const config = await getSurveySiteConfig();
  return <LandingConsentFlow landing={config.landing} />;
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import OfficialHome from "@/components/OfficialHome";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "Clínica Sáez | Vista Previa · Dermatólogo y Medicina Estética en Iquique",
  description:
    "Vista previa del sitio oficial de Clínica Sáez en Iquique con el Dr. Cristian Sáez.",
  robots: { index: false, follow: false },
};

function isDemoMode(): boolean {
  return (
    process.env.SITE_DEMO_MODE === "true" ||
    process.env.NEXT_PUBLIC_SITE_DEMO_MODE === "true"
  );
}

export default async function DemoHomePage() {
  if (!isDemoMode()) {
    redirect("/");
  }

  return <OfficialHome />;
}

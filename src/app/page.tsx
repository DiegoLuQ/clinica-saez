import type { Metadata } from "next";
import OfficialHome from "@/components/OfficialHome";
import UnderConstructionView from "@/components/UnderConstructionView";
import { WHATSAPP_DISPLAY } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

function isDemoMode(): boolean {
  return (
    process.env.SITE_DEMO_MODE === "true" ||
    process.env.NEXT_PUBLIC_SITE_DEMO_MODE === "true"
  );
}

export async function generateMetadata(): Promise<Metadata> {
  if (isDemoMode()) {
    return {
      title:
        "Clínica Sáez | Sitio en Construcción · Dr. Cristian Sáez - Iquique",
      description:
        `Clínica Sáez en Iquique. Estamos preparando nuestra nueva experiencia digital. Agenda tu consulta dermatológica o estética por WhatsApp al ${WHATSAPP_DISPLAY}.`,
      robots: { index: false, follow: false },
    };
  }

  return {
    title:
      "Clínica Sáez | Dermatólogo y Medicina Estética en Iquique · Dr. Cristian Sáez",
    description:
      "Clínica Sáez en Iquique: Dermatología clínica y Medicina Estética con el Dr. Cristian Sáez (Miembro SOCHIMCE). Tratamientos faciales, corporales, alopecia y cuidado de la piel en Edificio Galeno, Riquelme 776.",
    robots: { index: true, follow: true },
  };
}

export default async function HomePage() {
  if (isDemoMode()) {
    return <UnderConstructionView />;
  }

  return <OfficialHome />;
}

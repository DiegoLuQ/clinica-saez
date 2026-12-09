import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";
import GuidesExplorer from "@/components/GuidesExplorer";

export const metadata: Metadata = {
  title: "Guías de Dermatología y Medicina Estética en Iquique | Clínica Sáez",
  description:
    "Guías médicas sobre cuidado de la piel en el sol de Iquique, acné, alopecia, Hollywood Peeling, toxina botulínica y ozonoterapia por el Dr. Cristian Sáez.",
};

export default function GuiasPage() {
  return (
    <>
      <Navbar />
      <ScrollEffects />

      <section className="guias-hero">
        <div className="guias-hero-photo reveal" data-effect="fade-right" aria-hidden="true" />
        <div className="guias-hero-scrim" aria-hidden="true" />

        <div className="container guias-hero-inner">
          <div className="guias-hero-copy reveal" data-effect="fade-left">
            <nav className="breadcrumbs" aria-label="Ruta" style={{ justifyContent: "flex-start" }}>
              <Link href="/">Inicio</Link>
              <span>/</span>
              <span>Guías Médicas</span>
            </nav>

            <h1>
              Guías de <em>Dermatología &amp; Estética</em> en Iquique
            </h1>

            <p className="guias-hero-lead">
              Contenido educativo elaborado por nuestro equipo médico para responder
              tus dudas, prevenir problemas de la piel y conocer más sobre tratamientos
              dermatológicos y estéticos.
            </p>

            <div className="guias-pillars">
              <div className="guias-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M4 6h8a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z" />
                  <path d="M24 6h-8a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h9z" />
                </svg>
                <span>
                  Información
                  <br />
                  con respaldo médico
                </span>
              </div>

              <div className="guias-pillar-sep" aria-hidden="true" />

              <div className="guias-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M14 3l8 3.5v6.5c0 5.5-3.4 10-8 12-4.6-2-8-6.5-8-12V6.5L14 3z" />
                  <path d="M10.5 14l2.5 2.5 4.5-4.5" />
                </svg>
                <span>
                  Consejos de
                  <br />
                  prevención
                </span>
              </div>

              <div className="guias-pillar-sep" aria-hidden="true" />

              <div className="guias-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M22 5C14 6 8 12 6 22c9-2 15-8 16-17z" />
                  <path d="M22 5L11 16" />
                </svg>
                <span>
                  Cuidado de la piel
                  <br />
                  en el clima de Iquique
                </span>
              </div>

              <div className="guias-pillar-sep" aria-hidden="true" />

              <div className="guias-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M14 4l1.6 4.2L20 9.8l-4.4 1.6L14 15.6l-1.6-4.2L8 9.8l4.4-1.6L14 4z" />
                  <path d="M20 17l.9 2.2 2.1.8-2.1.8-.9 2.2-.9-2.2-2.1-.8 2.1-.8.9-2.2z" />
                </svg>
                <span>
                  Bienestar y
                  <br />
                  salud integral
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <GuidesExplorer />

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

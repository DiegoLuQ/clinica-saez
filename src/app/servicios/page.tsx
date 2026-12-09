import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";
import ServicesCatalog from "@/components/ServicesCatalog";
import { getPublicServices, getServiceImage } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tratamientos Dermatológicos y Medicina Estética en Iquique | Clínica Sáez",
  description:
    "Catálogo de dermatología clínica y medicina estética en Iquique: consulta dermatológica estándar, manchas, acné, lunares, alopecia, Botox, ácido hialurónico, Hollywood Peeling y ozonoterapia.",
};

export default async function ServiciosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const [services, params] = await Promise.all([
    getPublicServices(),
    searchParams,
  ]);
  const servicesWithImages = services.map((s) => ({
    ...s,
    imageUrl: getServiceImage(s.slug),
  }));

  return (
    <>
      <Navbar />
      <ScrollEffects />

      <section className="svc-hero">
        <div className="svc-hero-photo reveal" data-effect="fade-right" aria-hidden="true" />
        <div className="svc-hero-scrim" aria-hidden="true" />

        <div className="container svc-hero-inner">
          <div className="svc-hero-copy reveal" data-effect="fade-left">
            <nav
              className="breadcrumbs"
              aria-label="Ruta"
              style={{ justifyContent: "flex-start" }}
            >
              <Link href="/">Inicio</Link>
              <span>/</span>
              <span>Servicios</span>
            </nav>

            <h1>
              Tratamientos Dermatológicos
              <br />
              <em>&amp; Estética Médica</em>
            </h1>

            <p className="svc-hero-lead">
              Evaluación médica especializada y protocolos personalizados para la
              salud, luminosidad y armonía de tu piel.
            </p>

            <div className="svc-pillars">
              <div className="svc-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M14 3l8 3.5v6.5c0 5.5-3.4 10-8 12-4.6-2-8-6.5-8-12V6.5L14 3z" />
                  <path d="M14 9v8M10 13h8" />
                </svg>
                <span>
                  Atención
                  <br />
                  Médica Especializada
                </span>
              </div>

              <div className="svc-pillar-sep" aria-hidden="true" />

              <div className="svc-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M10 4h8M11 4v5l-5.5 9.5A2.5 2.5 0 0 0 7.7 22h12.6a2.5 2.5 0 0 0 2.2-3.5L17 9V4" />
                  <path d="M8.5 16.5h11" />
                </svg>
                <span>
                  Tecnología
                  <br />
                  de Vanguardia
                </span>
              </div>

              <div className="svc-pillar-sep" aria-hidden="true" />

              <div className="svc-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M22 5C14 6 8 12 6 22c9-2 15-8 16-17z" />
                  <path d="M22 5L11 16" />
                </svg>
                <span>
                  Tratamientos
                  <br />
                  Personalizados
                </span>
              </div>

              <div className="svc-pillar-sep" aria-hidden="true" />

              <div className="svc-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M14 7c-2.5 4-3 8.5 0 13 3-4.5 2.5-9 0-13z" />
                  <path d="M14 20c-4.5-1.5-8-5-9-9 4 .5 7.5 3.5 9 9z" />
                  <path d="M14 20c4.5-1.5 8-5 9-9-4 .5-7.5 3.5-9 9z" />
                </svg>
                <span>
                  Resultados
                  <br />
                  Naturales
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section treatments-section" style={{ paddingTop: "2.5rem" }}>
        <div className="container">
          <ServicesCatalog
            services={servicesWithImages}
            initialCategory={params.categoria ?? "todos"}
          />
        </div>
      </section>

      <section className="banner-quote reveal" data-effect="scale-reveal">
        <div className="container">
          <p className="banner-kicker">EVALUACIÓN MÉDICA PERSONALIZADA</p>
          <h2>
            “Cada piel merece un diagnóstico preciso antes de cualquier tratamiento.”
          </h2>
          <div style={{ marginTop: "1.75rem" }}>
            <Link href="/contacto" className="btn btn-primary shimmer-btn">
              Agendar evaluación en Clínica Sáez →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

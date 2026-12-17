import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";
import ServicesCatalog from "@/components/ServicesCatalog";
import {
  getPublicCategories,
  getPublicServices,
  getServiceImage,
} from "@/lib/public-data";

export const dynamic = "force-dynamic";

const CATEGORY_SEO: Record<
  string,
  { title: string; description: string }
> = {
  clinica: {
    title:
      "Dermatología Clínica en Iquique | Acné, Manchas, Lunares y Alopecia · Clínica Sáez",
    description:
      "Consulta dermatológica estándar, diagnóstico de lunares, tratamiento de acné, manchas, alergias y caída del cabello con el Dr. Cristian Sáez en Iquique.",
  },
  estetica: {
    title:
      "Estética Facial en Iquique | Armonización, Bioestimuladores y Botox · Clínica Sáez",
    description:
      "Medicina estética facial médica en Iquique: armonización facial, ADN de salmón, toxina botulínica, ácido hialurónico y Hollywood Peeling en Clínica Sáez.",
  },
  corporal: {
    title:
      "Estética Corporal y Ozonoterapia en Iquique | Clínica Sáez",
    description:
      "Tratamientos médicos corporales y ozonoterapia integrativa en Iquique para contorno, revitalización y bienestar celular en Edificio Galeno.",
  },
  procedimientos: {
    title:
      "Procedimientos Dermatológicos Menores en Iquique | Clínica Sáez",
    description:
      "Resección ambulatoria de verrugas, acrocordones y lesiones benignas con técnica estética segura por el Dr. Cristian Sáez en Iquique.",
  },
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}): Promise<Metadata> {
  const { categoria } = await searchParams;
  const cat = categoria && CATEGORY_SEO[categoria] ? categoria : null;
  const seo = cat ? CATEGORY_SEO[cat] : null;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clinicasaez.cl";
  const canonical = cat
    ? `${siteUrl}/servicios?categoria=${cat}`
    : `${siteUrl}/servicios`;

  const title =
    seo?.title ??
    "Tratamientos Dermatológicos y Medicina Estética en Iquique | Clínica Sáez";
  const description =
    seo?.description ??
    "Catálogo completo de dermatología clínica y medicina estética en Iquique: consulta dermatológica, armonización facial, bioestimuladores, Botox, ácido hialurónico y láser.";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      locale: "es_CL",
    },
  };
}

export default async function ServiciosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const [services, categories, params] = await Promise.all([
    getPublicServices(),
    getPublicCategories(),
    searchParams,
  ]);
  const servicesWithImages = services.map((s) => ({
    ...s,
    imageUrl: s.imageUrl || getServiceImage(s.slug),
  }));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clinicasaez.cl";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Servicios y Tratamientos · Clínica Sáez Iquique",
    url: `${siteUrl}/servicios`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: servicesWithImages.length,
      itemListElement: servicesWithImages.map((s, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteUrl}/servicios/${s.slug}`,
        name: s.name,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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

      <section className="section treatments-section" style={{ paddingTop: "3.25rem" }}>
        <div className="container">
          <div className="svc-catalog-header reveal" data-effect="fade-up">
            <div className="svc-catalog-eyebrow">
              <span />
              <small>NUESTROS TRATAMIENTOS</small>
              <span />
            </div>
            <h2 className="svc-catalog-title">
              Tratamientos diseñados para tu bienestar.
            </h2>
            <p className="svc-catalog-sub">
              Conoce nuestras alternativas de atención médica y encuentra el
              tratamiento adecuado mediante una evaluación profesional
              personalizada.
            </p>
          </div>

          <ServicesCatalog
            services={servicesWithImages}
            categories={categories}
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

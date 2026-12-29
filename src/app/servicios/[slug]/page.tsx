import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";
import {
  getPublicCategories,
  getPublicServiceBySlug,
  getPublicServices,
  getServiceImage,
} from "@/lib/public-data";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  clinica: "Dermatología Clínica",
  estetica: "Estética Facial",
  corporal: "Corporal & Ozono",
  procedimientos: "Procedimientos Menores",
};

const CATEGORY_GUIDANCE: Record<
  string,
  { audience: string; approach: string; followup: string }
> = {
  clinica: {
    audience:
      "Adultos y adolescentes que buscan un diagnóstico médico certero frente a síntomas cutáneos, capilares o ungueales.",
    approach:
      "Anamnesis completa, evaluación dermatoscópica cuando corresponde y plan terapéutico basado en evidencia clínica.",
    followup:
      "Indicaciones claras de cuidado diario, fotoprotección adaptada al clima de Iquique y control de evolución.",
  },
  estetica: {
    audience:
      "Pacientes que desean mejorar calidad, luminosidad, firmeza o armonía facial manteniendo una expresión natural.",
    approach:
      "Valoración anatómica previa realizada directamente por el Dr. Cristian Sáez (Miembro SOCHIMCE) con insumos certificados.",
    followup:
      "Protocolo personalizado según fototipo y exposición solar, con recomendaciones posteriores y control médico.",
  },
  corporal: {
    audience:
      "Personas que buscan apoyo médico para contorno corporal, recuperación tisular o terapias complementarias de bienestar.",
    approach:
      "Evaluación clínica previa para definir la indicación segura, número de sesiones y combinación terapéutica adecuada.",
    followup:
      "Acompañamiento progresivo y pautas médicas para potenciar y sostener los resultados de forma saludable.",
  },
  procedimientos: {
    audience:
      "Pacientes con lesiones benignas evaluadas previamente que requieren un procedimiento ambulatorio preciso y seguro.",
    approach:
      "Evaluación diagnóstica previa, técnica médica limpia y enfoque estético para cuidar el proceso de cicatrización.",
    followup:
      "Indicaciones detalladas de curación, cuidados solares y control en caso necesario.",
  },
};

function formatClp(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublicServiceBySlug(slug);

  if (!service) {
    return {
      title: "Tratamiento no encontrado | Clínica Sáez",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clinicasaez.cl";
  const canonical = `${siteUrl}/servicios/${service.slug}`;
  const title = service.seoTitle || `${service.name} en Iquique | Clínica Sáez`;
  const description =
    service.metaDescription ||
    `${service.description} Atención médica especializada con el Dr. Cristian Sáez en Edificio Galeno, Iquique.`;
  const ogImage = getServiceImage(service.slug, service.imageUrl);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      locale: "es_CL",
      ...(ogImage ? { images: [{ url: ogImage, alt: service.name }] } : {}),
    },
  };
}

export default async function ServicioDetallePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, allServices, allCategories] = await Promise.all([
    getPublicServiceBySlug(slug),
    getPublicServices(),
    getPublicCategories(),
  ]);

  if (!service) {
    notFound();
  }

  const matchedCategory = allCategories.find((c) => c.slug === service.category);
  const categoryLabel =
    matchedCategory?.name ||
    CATEGORY_LABELS[service.category] ||
    "Atención Especializada";
  const guidance =
    CATEGORY_GUIDANCE[service.category] ?? CATEGORY_GUIDANCE.clinica;

  const related = allServices
    .filter((s) => s.id !== service.id)
    .sort((a, b) =>
      a.category === service.category && b.category !== service.category
        ? -1
        : b.category === service.category && a.category !== service.category
        ? 1
        : 0
    )
    .slice(0, 3);

  const serviceImage = getServiceImage(service.slug, service.imageUrl);
  const whatsappUrl = getWhatsAppUrl(
    `Hola Clínica Sáez, quisiera consultar por ${service.name} con el Dr. Cristian Sáez.`
  );

  const hasPriceCard =
    service.showPrice !== false &&
    (service.priceOptions.length > 0 || service.price != null);
  const hasHighlightsCard = service.highlights.length > 0;

  // Separar título en dos líneas editoriales si tiene "—", "–" o ":"
  const titleMatch = service.name.match(/^([^—–:]+?)\s*[—–:]\s*(.+)$/);
  const titleMain = titleMatch ? titleMatch[1].trim() : service.name;
  const titleAccent = titleMatch ? titleMatch[2].trim() : null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clinicasaez.cl";
  const minOptionPrice =
    service.showPrice === false
      ? null
      : service.priceOptions.length > 0
        ? Math.min(...service.priceOptions.map((o) => o.price))
        : service.price;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalProcedure",
        name: service.name,
        description: service.metaDescription || service.description,
        url: `${siteUrl}/servicios/${service.slug}`,
        ...(serviceImage
          ? {
              image: `${siteUrl}${serviceImage.startsWith("/") ? serviceImage : `/${serviceImage}`}`,
            }
          : {}),
        ...(minOptionPrice != null
          ? {
              offers: {
                "@type": "Offer",
                priceCurrency: "CLP",
                price: minOptionPrice,
                availability: "https://schema.org/InStock",
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${siteUrl}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Servicios",
            item: `${siteUrl}/servicios`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: service.name,
            item: `${siteUrl}/servicios/${service.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <ScrollEffects />

      <section className="svc-pdp-section">
        <div className="container">
          <nav className="svc-pdp-breadcrumb" aria-label="Ruta">
            <Link href="/" className="svc-pdp-breadcrumb-home">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
              </svg>
              <span>Inicio</span>
            </Link>
            <span className="svc-pdp-breadcrumb-sep">/</span>
            <Link href="/servicios">Servicios</Link>
            <span className="svc-pdp-breadcrumb-sep">/</span>
            <span className="svc-pdp-breadcrumb-current">{service.name}</span>
          </nav>

          <div className={`svc-pdp-hero ${serviceImage ? "" : "is-single"}`}>
            <div className="svc-pdp-hero-content">
              <span className="svc-pdp-eyebrow">{categoryLabel}</span>
              <h1 className="svc-pdp-title">
                <span>{titleMain}</span>
                {titleAccent && (
                  <>
                    {" "}
                    <em className="svc-pdp-title-accent">
                      {titleAccent}
                      <svg
                        className="svc-pdp-title-swoosh"
                        viewBox="0 0 260 16"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 11C58 4 148 3 256 9"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M126 11C154 7 182 8 205 13"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          opacity="0.65"
                        />
                      </svg>
                    </em>
                  </>
                )}
              </h1>
              <p className="svc-pdp-desc">{service.description}</p>

              <div className="svc-pdp-trust-circles">
                <div className="svc-pdp-trust-circle-item">
                  <span className="svc-pdp-trust-circle" aria-hidden="true">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  <span>Evaluación médica personalizada</span>
                </div>
                <div className="svc-pdp-trust-circle-item">
                  <span className="svc-pdp-trust-circle" aria-hidden="true">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 3h12l4 6-10 12L2 9l4-6z" />
                      <path d="M2 9h20" />
                    </svg>
                  </span>
                  <span>Insumos certificados</span>
                </div>
                <div className="svc-pdp-trust-circle-item">
                  <span className="svc-pdp-trust-circle" aria-hidden="true">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                    </svg>
                  </span>
                  <span>Resultado natural y seguro</span>
                </div>
              </div>

              {(service.procedureDetails?.duration ||
                service.procedureDetails?.sessions) && (
                <div className="svc-pdp-meta-rows">
                  {service.procedureDetails.duration && (
                    <div className="svc-pdp-meta-row">
                      <span className="svc-pdp-meta-row-label">
                        <span className="svc-pdp-meta-row-icon" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                          </svg>
                        </span>
                        <strong>Duración:</strong>
                      </span>
                      <span className="svc-pdp-meta-row-text">
                        {service.procedureDetails.duration}
                      </span>
                    </div>
                  )}
                  {service.procedureDetails.sessions && (
                    <div className="svc-pdp-meta-row">
                      <span className="svc-pdp-meta-row-label">
                        <span className="svc-pdp-meta-row-icon" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="4" width="18" height="18" rx="3" />
                            <path d="M16 2v4M8 2v4M3 10h18" />
                          </svg>
                        </span>
                        <strong>Sesiones:</strong>
                      </span>
                      <span className="svc-pdp-meta-row-text">
                        {service.procedureDetails.sessions}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="svc-pdp-ctas">
                <Link
                  href={`/contacto?tratamiento=${encodeURIComponent(service.name)}`}
                  className="svc-pdp-btn svc-pdp-btn-primary"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="3" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                    <path d="M9 15l2 2 4-4" />
                  </svg>
                  <span>Agendar evaluación →</span>
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="svc-pdp-btn svc-pdp-btn-outline"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  <span>Consultar por WhatsApp</span>
                </a>
              </div>
            </div>

            {serviceImage && (
              <div className="svc-pdp-hero-media">
                <div className="svc-pdp-image-card">
                  <img src={serviceImage} alt={service.name} />
                </div>
              </div>
            )}
          </div>

          {hasHighlightsCard && (
            <div className="svc-pdp-benefits-strip">
              <div className="svc-pdp-benefits-head">
                <span className="svc-pdp-benefits-lotus" aria-hidden="true">
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 20c4.5-2.5 7-6.5 7-11-3.5 0-5.5 2-7 5-1.5-3-3.5-5-7-5 0 4.5 2.5 8.5 7 11z" />
                    <path d="M12 20V5c-2.5 2-3.5 4.5-3.5 7.5" />
                    <path d="M12 5c2.5 2 3.5 4.5 3.5 7.5" />
                  </svg>
                </span>
                <h2>Beneficios e indicaciones incluidas</h2>
              </div>
              <ul className="svc-pdp-benefits-list">
                {service.highlights.map((item) => (
                  <li key={item}>
                    <span className="svc-pdp-benefits-check" aria-hidden="true">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12 5 5L20 7" />
                      </svg>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hasPriceCard && (
            <div className="svc-pdp-info-grid is-single">
              <div className="svc-pdp-card">
                <div className="svc-pdp-card-head">
                  <span className="svc-pdp-card-icon" aria-hidden="true">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <ellipse cx="12" cy="6" rx="8" ry="3" />
                      <path d="M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6" />
                      <path d="M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" />
                    </svg>
                  </span>
                  <h2>Opciones y valores</h2>
                </div>

                <div className="svc-pdp-price-list">
                  {service.priceOptions.length > 0 ? (
                    service.priceOptions.map((opt) => (
                      <div key={opt.label} className="svc-pdp-price-row">
                        <span>{opt.label}</span>
                        <strong>{formatClp(opt.price)}</strong>
                      </div>
                    ))
                  ) : (
                    <div className="svc-pdp-price-row">
                      <span>Valor de referencia</span>
                      <strong>{formatClp(service.price as number)}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="svc-pdp-clinical-grid">
            <article className="svc-pdp-clinical-card is-wide">
              <div className="svc-pdp-clinical-head">
                <span className="svc-pdp-clinical-icon" aria-hidden="true">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="9" cy="8" r="3" />
                    <path d="M3 19c0-2.8 2.7-5 6-5s6 2.2 6 5" />
                    <circle cx="17" cy="9" r="2.2" />
                    <path d="M16 14.3c2.5.4 4.5 2.2 4.5 4.7" />
                  </svg>
                </span>
                <div>
                  <span className="svc-pdp-clinical-step">01 · Indicación</span>
                  <h3>¿Para quién está indicado?</h3>
                </div>
              </div>
              <p>{service.procedureDetails?.audience || guidance.audience}</p>
              <svg
                className="svc-pdp-clinical-wave"
                viewBox="0 0 400 40"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0 34 C90 38, 170 28, 250 18 C320 9, 365 8, 400 12 L400 40 L0 40 Z"
                  fill="currentColor"
                />
              </svg>
            </article>

            <article className="svc-pdp-clinical-card">
              <div className="svc-pdp-clinical-head">
                <span className="svc-pdp-clinical-icon" aria-hidden="true">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4.5 3v6a4.5 4.5 0 0 0 9 0V3" />
                    <path d="M9 13.5V16a4 4 0 0 0 8 0v-2.5" />
                    <circle cx="17" cy="11" r="2" />
                  </svg>
                </span>
                <div>
                  <span className="svc-pdp-clinical-step">02 · Criterio Médico</span>
                  <h3>Cómo lo abordamos</h3>
                </div>
              </div>
              <p>{guidance.approach}</p>
              <svg
                className="svc-pdp-clinical-wave"
                viewBox="0 0 400 40"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0 24 C85 36, 175 18, 265 14 C330 11, 370 16, 400 22 L400 40 L0 40 Z"
                  fill="currentColor"
                />
              </svg>
            </article>

            <article className="svc-pdp-clinical-card">
              <div className="svc-pdp-clinical-head">
                <span className="svc-pdp-clinical-icon" aria-hidden="true">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="17" rx="3" />
                    <path d="M16 2v4M8 2v4M3 9h18" />
                    <path d="m9 14.5 2 2 4-4" />
                  </svg>
                </span>
                <div>
                  <span className="svc-pdp-clinical-step">03 · Seguimiento</span>
                  <h3>Cuidados y control</h3>
                </div>
              </div>
              {service.procedureDetails?.aftercare &&
              service.procedureDetails.aftercare.length > 0 ? (
                <ul className="svc-pdp-clinical-list">
                  {service.procedureDetails.aftercare.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p>{guidance.followup}</p>
              )}
              <svg
                className="svc-pdp-clinical-wave"
                viewBox="0 0 400 40"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0 30 C75 16, 160 12, 240 24 C315 34, 360 22, 400 18 L400 40 L0 40 Z"
                  fill="currentColor"
                />
              </svg>
            </article>
          </div>

          {service.procedureDetails?.overview && (
            <div className="svc-pdp-overview-dark">
              <div className="svc-pdp-overview-art" aria-hidden="true">
                <svg
                  viewBox="0 0 110 150"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M58 14 C40 30, 31 54, 24 80 C18 102, 10 118, 4 134" />
                  <path d="M58 14 C64 26, 67 36, 70 46 C73 54, 80 62, 85 69 C88 73, 86 78, 80 79 C77 80, 76 83, 78 86 C80 88, 79 91, 76 92 C78 96, 76 101, 70 103 C67 104, 64 109, 59 114 C47 124, 34 128, 16 132" />
                  <path d="M62 56 C67 54, 72 54, 76 56" opacity="0.85" />
                  <path d="M64 62 C68 64, 72 64, 75 61" opacity="0.7" />
                  <path d="M40 124 C56 126, 74 132, 92 142" opacity="0.65" />
                </svg>
              </div>
              <div className="svc-pdp-overview-body">
                <span className="svc-pdp-overview-eyebrow">
                  Sobre el procedimiento
                </span>
                <h2>¿En qué consiste {service.name}?</h2>
                <p>{service.procedureDetails.overview}</p>
              </div>
            </div>
          )}

          {service.specialist && (
            <div className="svc-specialist-card svc-pdp-extra-block">
              {service.specialist.imageUrl && (
                <img
                  src={service.specialist.imageUrl}
                  alt={service.specialist.name}
                  className="svc-specialist-avatar"
                />
              )}
              <div className="svc-specialist-info">
                <span className="approach-step">Especialista a cargo</span>
                <h3>{service.specialist.name}</h3>
                <p className="svc-specialist-role">{service.specialist.specialty}</p>
                {service.specialist.bio && (
                  <p className="svc-specialist-bio">{service.specialist.bio}</p>
                )}
                <div className="svc-specialist-links">
                  {service.specialist.whatsapp && (
                    <a
                      href={`https://wa.me/${service.specialist.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, quisiera consultar con ${service.specialist.name} por ${service.name}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline"
                    >
                      WhatsApp especialista →
                    </a>
                  )}
                  {service.specialist.email && (
                    <a
                      href={`mailto:${service.specialist.email}`}
                      className="svc-specialist-mail"
                    >
                      {service.specialist.email}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {service.procedureDetails?.steps &&
            service.procedureDetails.steps.length > 0 && (
              <div className="svc-steps-block svc-pdp-extra-block">
                <span className="section-eyebrow">Paso a paso</span>
                <h2 className="section-title">
                  ¿Cómo se realiza el <em>tratamiento</em>?
                </h2>
                <div className="svc-steps-grid">
                  {service.procedureDetails.steps.map((step, i) => (
                    <article key={step.title} className="svc-step-card">
                      <span className="svc-step-num">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3>{step.title}</h3>
                      <p>{step.detail}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}

          {service.procedureDetails?.faqs &&
            service.procedureDetails.faqs.length > 0 && (
              <div className="svc-faqs-block svc-pdp-extra-block">
                <span className="section-eyebrow">Dudas frecuentes</span>
                <h2 className="section-title">
                  Preguntas sobre <em>{service.name}</em>
                </h2>
                <div className="svc-faqs-list">
                  {service.procedureDetails.faqs.map((faq) => (
                    <details key={faq.question} className="svc-faq-item">
                      <summary>{faq.question}</summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
        </div>
      </section>

      <section className="svc-pdp-related">
        <div className="container">
          <div className="svc-pdp-rel-header">
            <span className="svc-pdp-rel-eyebrow">
              También te puede interesar
            </span>
            <h2 className="svc-pdp-rel-title">
              Otros <em>tratamientos relacionados</em>
            </h2>
          </div>

          <div className="svc-pdp-rel-grid">
            {related.map((item) => {
              const itemImage = getServiceImage(item.slug, item.imageUrl);
              return (
                <article key={item.id} className="svc-pdp-rel-card">
                  <div
                    className={`svc-pdp-rel-media ${
                      itemImage ? "has-image" : "is-empty"
                    }`}
                  >
                    {itemImage && (
                      <img
                        src={itemImage}
                        alt={item.name}
                        loading="lazy"
                        style={{
                          objectPosition: item.imagePosition || "50% 25%",
                        }}
                      />
                    )}
                    <span className="svc-pdp-rel-badge" aria-hidden="true">
                      {item.icon || "✦"}
                    </span>
                  </div>
                  <div className="svc-pdp-rel-body">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <Link
                      href={`/servicios/${item.slug}`}
                      className="svc-pdp-rel-link"
                    >
                      Ver ficha del tratamiento →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="svc-pdp-rel-footer">
            <Link href="/servicios" className="svc-pdp-catalog-btn">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span>Volver al catálogo completo</span>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";
import {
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
  const [service, allServices] = await Promise.all([
    getPublicServiceBySlug(slug),
    getPublicServices(),
  ]);

  if (!service) {
    notFound();
  }

  const categoryLabel =
    CATEGORY_LABELS[service.category] ?? "Atención Especializada";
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
        ...(serviceImage ? { image: `${siteUrl}${serviceImage.startsWith("/") ? serviceImage : `/${serviceImage}`}` } : {}),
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

      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Ruta">
            <Link href="/">Inicio</Link>
            <span>/</span>
            <Link href="/servicios">Servicios</Link>
            <span>/</span>
            <span>{service.name}</span>
          </nav>

          <div className="svc-detail-eyebrow-wrap">
            <span className="section-eyebrow">{categoryLabel}</span>
          </div>
          <h1>{service.name}</h1>
          <p>{service.description}</p>

          {(service.procedureDetails?.duration || service.procedureDetails?.sessions) && (
            <div className="svc-meta-pills">
              {service.procedureDetails.duration && (
                <span className="svc-meta-pill">
                  ⏱️ Duración: <strong>{service.procedureDetails.duration}</strong>
                </span>
              )}
              {service.procedureDetails.sessions && (
                <span className="svc-meta-pill">
                  📅 Sesiones: <strong>{service.procedureDetails.sessions}</strong>
                </span>
              )}
            </div>
          )}

          {service.showPrice !== false &&
            (service.priceOptions.length > 0 ? (
              <div className="service-detail-options">
                <h3>Opciones y valores</h3>
                <div className="service-options-list">
                  {service.priceOptions.map((opt) => (
                    <div key={opt.label} className="service-option-box">
                      <span>{opt.label}</span>
                      <strong>{formatClp(opt.price)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              service.price != null && (
                <div className="svc-detail-price">
                  Valor de referencia: <strong>{formatClp(service.price)}</strong>
                </div>
              )
            ))}

          {service.highlights.length > 0 && (
            <div className="service-detail-highlights">
              <h3>Beneficios e indicaciones incluidas</h3>
              <ul>
                {service.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {serviceImage && (
            <div className="svc-detail-banner">
              <img src={serviceImage} alt={service.name} />
            </div>
          )}

          <div className="svc-detail-ctas">
            <Link
              href={`/contacto?tratamiento=${encodeURIComponent(service.name)}`}
              className="btn btn-primary shimmer-btn"
            >
              Agendar evaluación para este tratamiento →
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: "2.5rem" }}>
        <div className="container">
          {service.procedureDetails?.overview && (
            <div className="svc-overview-card reveal" data-effect="fade-up">
              <span className="approach-step">Sobre el procedimiento</span>
              <h2>¿En qué consiste {service.name}?</h2>
              <p>{service.procedureDetails.overview}</p>
            </div>
          )}

          <div className="svc-detail-grid reveal" data-effect="fade-up">
            <article className="approach-card">
              <span className="approach-step">01 · Indicación</span>
              <h3>¿Para quién está indicado?</h3>
              <p>{service.procedureDetails?.audience || guidance.audience}</p>
            </article>
            <article className="approach-card">
              <span className="approach-step">02 · Criterio Médico</span>
              <h3>Cómo lo abordamos</h3>
              <p>{guidance.approach}</p>
            </article>
            <article className="approach-card">
              <span className="approach-step">03 · Seguimiento</span>
              <h3>Cuidados y control</h3>
              {service.procedureDetails?.aftercare &&
              service.procedureDetails.aftercare.length > 0 ? (
                <ul className="svc-aftercare-list">
                  {service.procedureDetails.aftercare.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p>{guidance.followup}</p>
              )}
            </article>
          </div>

          {service.specialist && (
            <div className="svc-specialist-card reveal" data-effect="fade-up">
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
              <div className="svc-steps-block reveal" data-effect="fade-up">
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
              <div className="svc-faqs-block reveal" data-effect="fade-up">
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

      <section className="section treatments-section">
        <div className="container">
          <div className="section-header center reveal" data-effect="fade-up">
            <span className="section-eyebrow">También te puede interesar</span>
            <h2 className="section-title">
              Otros <em>tratamientos relacionados</em>
            </h2>
          </div>

          <div className="treatments-grid svc-related-grid">
            {related.map((item) => {
              const itemImage = getServiceImage(item.slug, item.imageUrl);
              return (
                <article
                  key={item.id}
                  className={`treatment-card ${itemImage ? "treatment-card-media" : ""} reveal`}
                >
                  {itemImage ? (
                    <div className="treatment-thumb">
                      <img src={itemImage} alt={item.name} loading="lazy" />
                    </div>
                  ) : (
                    <div className="treatment-icon">{item.icon}</div>
                  )}
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <Link href={`/servicios/${item.slug}`} className="card-link">
                    Ver ficha →
                  </Link>
                </article>
              );
            })}
          </div>

          <div className="section-cta-wrap">
            <Link href="/servicios" className="btn btn-outline">
              ← Volver al catálogo completo
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

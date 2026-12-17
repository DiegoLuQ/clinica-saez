import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import SplashIntro from "@/components/SplashIntro";
import ScrollEffects from "@/components/ScrollEffects";
import PromotionBanner from "@/components/PromotionBanner";
import ContactForm from "@/components/ContactForm";
import FaqAccordion from "@/components/FaqAccordion";
import {
  getActiveHomePromotion,
  getFeaturedServices,
  getPublicServices,
  getServiceImage,
} from "@/lib/public-data";
import { getScheduleConfig } from "@/lib/schedule";
import { WHATSAPP_DISPLAY, WHATSAPP_TEL } from "@/lib/whatsapp";

const HOME_FAQS = [
  {
    question:
      "¿Qué especialidades atiende el Dr. Cristian Sáez en Clínica Sáez Iquique?",
    answer:
      "Atiende consultas de dermatología clínica (manchas, acné, lunares, hongos, dermatitis, alopecia y resección de verrugas) junto a medicina estética facial y corporal con respaldo SOCHIMCE.",
  },
  {
    question:
      "¿Qué tratamientos realizan para manchas solares y rejuvenecimiento facial?",
    answer:
      "Realizamos evaluación médica personalizada y protocolos adaptados al sol de Tarapacá, incluyendo Hollywood Peeling, toxina botulínica, ácido hialurónico, bioestimuladores de colágeno y terapias despigmentantes.",
  },
  {
    question:
      "¿Ofrecen diagnóstico y tratamientos médicos para la alopecia o caída del cabello?",
    answer:
      "Sí. Evaluamos la causa clínica de la caída capilar y diseñamos esquemas médicos que pueden incluir mesoterapia capilar, plasma rico en plaquetas (PRP) y tratamientos tópicos u orales indicados por el especialista.",
  },
  {
    question: "¿Dónde está ubicada Clínica Sáez y cómo agendar hora?",
    answer:
      `Estamos en Riquelme 776, oficina 303, Edificio Galeno, Iquique. Puedes agendar tu hora mediante el formulario web o por WhatsApp al ${WHATSAPP_DISPLAY}.`,
  },
];

export default async function OfficialHome() {
  const [services, featuredServices, activePromotion, schedule] = await Promise.all([
    getPublicServices(),
    getFeaturedServices(),
    getActiveHomePromotion(),
    getScheduleConfig(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalBusiness",
        "@id": "https://clinicasaez.cl/#clinic",
        name: "Clínica Sáez — Dermatología y Medicina Estética",
        url: "https://clinicasaez.cl/",
        telephone: WHATSAPP_TEL,
        priceRange: "$$",
        medicalSpecialty: ["Dermatology", "AestheticMedicine"],
        address: {
          "@type": "PostalAddress",
          streetAddress: "Riquelme 776, oficina 303, Edificio Galeno",
          addressLocality: "Iquique",
          addressRegion: "Tarapacá",
          addressCountry: "CL",
        },
      },
      {
        "@type": "Physician",
        name: "Dr. Cristian Sáez",
        medicalSpecialty: ["Dermatology", "AestheticMedicine"],
        memberOf: {
          "@type": "Organization",
          name: "SOCHIMCE - Sociedad Chilena de Medicina Estética",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SplashIntro />
      <Navbar darkHero />
      <ScrollEffects />

      {/* 3. HERO SECTION */}
      <section id="inicio" className="hero hero-editorial">
        <div className="hero-bg-photo" aria-hidden="true" />
        <div className="hero-bg-scrim" aria-hidden="true" />

        <div className="container hero-editorial-inner">
          <div className="hero-brand-lockup hero-stagger">
            <div className="hero-logo-circle">
              <img src="/imgs/webp/logoSaez.webp" alt="Logo Clínica Sáez" />
            </div>
            <span className="hero-brand-name">CLÍNICA SÁEZ</span>
            <div className="hero-brand-sub">
              <span />
              <small>DERMATOLOGÍA &amp; ESTÉTICA</small>
              <span />
            </div>
          </div>

          <h1 className="hero-editorial-title hero-stagger">
            Dermatología y Medicina Estética <em>en Iquique</em>
          </h1>

          <h2 className="hero-editorial-subtitle hero-stagger">
            Ciencia, tecnología y experiencia para una piel saludable, natural y en
            equilibrio.
          </h2>

          <div className="hero-pillars hero-stagger" role="list">
            <div className="hero-pillar" role="listitem">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="14" cy="14" r="7" />
                <path d="M19.5 19.5L26 26" />
                <path d="M11.5 14a2.5 2.5 0 0 1 2.5-2.5" />
              </svg>
              <span>
                Dermatología
                <br />
                Clínica
              </span>
            </div>
            <div className="hero-pillar-sep" aria-hidden="true" />
            <div className="hero-pillar" role="listitem">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 7c-2.5 4-3 8.5 0 13 3-4.5 2.5-9 0-13z" />
                <path d="M16 20c-4.5-1.5-8-5-9-9 4 .5 7.5 3.5 9 9z" />
                <path d="M16 20c4.5-1.5 8-5 9-9-4 .5-7.5 3.5-9 9z" />
                <path d="M9 24h14" />
              </svg>
              <span>
                Estética
                <br />
                Facial
              </span>
            </div>
            <div className="hero-pillar-sep" aria-hidden="true" />
            <div className="hero-pillar" role="listitem">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 6c1.5 3 1.5 6 0 9s-1.5 7 0 11" />
                <path d="M20 6c-1.5 3-1.5 6 0 9s1.5 7 0 11" />
                <path d="M13 15h6" />
              </svg>
              <span>
                Estética
                <br />
                Corporal
              </span>
            </div>
            <div className="hero-pillar-sep" aria-hidden="true" />
            <div className="hero-pillar" role="listitem">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 6l1.8 4.6L22.5 12l-4.7 1.4L16 18l-1.8-4.6L9.5 12l4.7-1.4L16 6z" />
                <path d="M23 18l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5z" />
              </svg>
              <span>
                Salud Capilar
                <br />&amp; Bienestar
              </span>
            </div>
          </div>

          <div className="hero-editorial-cta hero-stagger">
            <a href="#contacto" className="btn-gold-pill">
              <span>Agendar evaluación</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* 4. MARQUESINA */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          <span>Manchas, Quemaduras y Cicatrices</span>
          <i>✦</i>
          <span>Hollywood Peeling</span>
          <i>✦</i>
          <span>Toxina Botulínica &amp; Ácido Hialurónico</span>
          <i>✦</i>
          <span>Evaluación de Lunares y Quistes</span>
          <i>✦</i>
          <span>Acné y sus Secuelas</span>
          <i>✦</i>
          <span>Tratamiento para Alopecia</span>
          <i>✦</i>
          <span>Medicina Estética Corporal &amp; Ozonoterapia</span>
          <i>✦</i>
          <span>Alergias Cutáneas y Dermatitis</span>
          <i>✦</i>
          <span>Manchas, Quemaduras y Cicatrices</span>
          <i>✦</i>
          <span>Hollywood Peeling</span>
          <i>✦</i>
          <span>Toxina Botulínica &amp; Ácido Hialurónico</span>
          <i>✦</i>
          <span>Evaluación de Lunares y Quistes</span>
          <i>✦</i>
          <span>Acné y sus Secuelas</span>
          <i>✦</i>
          <span>Tratamiento para Alopecia</span>
          <i>✦</i>
          <span>Medicina Estética Corporal &amp; Ozonoterapia</span>
          <i>✦</i>
          <span>Alergias Cutáneas y Dermatitis</span>
          <i>✦</i>
        </div>
      </div>

      {/* 2. ESPECIALIDADES */}
      <section id="especialidades" className="section specialties-section">
        <div className="container">
          <div className="section-header center reveal" data-effect="fade-up">
            <span className="section-eyebrow">Áreas Médicas</span>
            <h2 className="section-title">
              Nuestras <em>Especialidades</em>
            </h2>
            <p className="section-subtitle">
              Atención integral de piel, cabello y uñas combinando rigor clínico
              y medicina estética responsable en Iquique.
            </p>
          </div>

          <div className="specialties-grid reveal" data-effect="fade-up">
            <Link href="/servicios?categoria=clinica" className="specialty-card">
              <span className="specialty-num">01</span>
              <h3>Dermatología Clínica</h3>
              <p>
                Diagnóstico y tratamiento médico de acné, manchas, lunares,
                dermatitis, alergias y hongos en adultos y adolescentes.
              </p>
              <span className="card-link">Explorar área →</span>
            </Link>

            <Link href="/servicios?categoria=estetica" className="specialty-card">
              <span className="specialty-num">02</span>
              <h3>Estética Facial</h3>
              <p>
                Toxina botulínica, ácido hialurónico, bioestimuladores y
                Hollywood Peeling con foco en resultados armónicos y naturales.
              </p>
              <span className="card-link">Explorar área →</span>
            </Link>

            <Link href="/servicios?categoria=corporal" className="specialty-card">
              <span className="specialty-num">03</span>
              <h3>Estética Corporal &amp; Ozono</h3>
              <p>
                Evaluación corporal médica, protocolos reafirmantes y
                Ozonoterapia en alianza clínica con Vida Ozono.
              </p>
              <span className="card-link">Explorar área →</span>
            </Link>

            <Link
              href="/servicios/caida-del-cabello-alopecia"
              className="specialty-card"
            >
              <span className="specialty-num">04</span>
              <h3>Dermatología Capilar</h3>
              <p>
                Estudio médico de la alopecia y caída del cabello con
                mesoterapia capilar, PRP y esquemas personalizados.
              </p>
              <span className="card-link">Explorar área →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. CONOCE AL DR. CRISTIAN SÁEZ */}
      <section id="especialista" className="section about-section">
        <div className="container about-grid">
          <div className="about-card-wrap reveal" data-effect="fade-up">
            <div className="specialist-portrait-card">
              <div className="specialist-frame-stage">
                <div className="specialist-photo-wrap">
                  <img
                    src="/imgs/webp/doc-cristiansaez.webp"
                    alt="Dr. Cristian Sáez - Dermatólogo y Medicina Estética en Iquique"
                    className="specialist-photo"
                  />
                  <div className="specialist-photo-fade" />
                  <span className="specialist-frame-corner tl" aria-hidden="true" />
                  <span className="specialist-frame-corner tr" aria-hidden="true" />
                  <span className="specialist-frame-corner bl" aria-hidden="true" />
                  <span className="specialist-frame-corner br" aria-hidden="true" />
                  <div className="specialist-badge">
                    <span className="specialist-badge-dot" />
                    <span>Dr. Cristian Sáez · SOCHIMCE</span>
                  </div>
                </div>
              </div>
              <div className="specialist-card-body">
                <span className="section-eyebrow light">Filosofía Clínica Sáez</span>
                <h3>Salud cutánea con mirada estética y rigor médico</h3>
                <div className="about-stats">
                  <div className="stat">
                    <strong className="counter" data-target="7">
                      0
                    </strong>
                    <span>Áreas Dermatológicas Especializadas</span>
                  </div>
                  <div className="stat">
                    <strong className="counter" data-target="100" data-suffix="%">
                      0
                    </strong>
                    <span>Evaluación Médica Personalizada</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="about-content reveal" data-effect="fade-right">
            <span className="section-eyebrow">Nuestro Especialista</span>
            <h2 className="section-title">
              Dr. Cristian Sáez <em>· Dermatólogo</em>
            </h2>
            <p className="lead-text">
              Atención profesional enfocada en el diagnóstico preciso y tratamiento
              efectivo de afecciones de la piel, cabello y uñas en adultos y
              adolescentes.
            </p>
            <p className="body-text">
              En <strong>Clínica Sáez</strong> te acompañamos desde la prevención
              —como el control oportuno de lunares— hasta la recuperación estética de
              manchas, cicatrices y secuelas de acné, en un ambiente tranquilo y cercano
              en el corazón de Iquique.
            </p>

            <ul className="check-list">
              <li>
                <span className="check-icon">✓</span>
                Diagnóstico dermatológico especializado de piel, pelo y uñas.
              </li>
              <li>
                <span className="check-icon">✓</span>
                Medicina estética facial, corporal y capilar con respaldo SOCHIMCE.
              </li>
              <li>
                <span className="check-icon">✓</span>
                Alianza médica en ozonoterapia (Vida Ozono) y coordinación directa por
                WhatsApp.
              </li>
            </ul>

            <Link href="/quienes-somos" className="link-arrow">
              Conocer más sobre Clínica Sáez y el Dr. Cristian Sáez →
            </Link>
          </div>
        </div>
      </section>

      {/* 4. ¿QUÉ NECESITAS TRATAR? */}
      <section id="necesidades" className="section needs-section">
        <div className="container">
          <div className="section-header center reveal" data-effect="fade-up">
            <span className="section-eyebrow">Acceso Rápido</span>
            <h2 className="section-title">
              ¿Qué necesitas <em>tratar</em>?
            </h2>
            <p className="section-subtitle">
              Selecciona el motivo de tu consulta para conocer el enfoque médico
              y agendar tu evaluación.
            </p>
          </div>

          <div className="needs-grid reveal" data-effect="fade-up">
            <Link
              href="/servicios/tratamiento-acne-secuelas"
              className="need-chip"
            >
              <span className="need-icon">✧</span>
              <div>
                <strong>Acné y secuelas</strong>
                <small>Control médico y cicatrices</small>
              </div>
              <span className="need-arrow">→</span>
            </Link>

            <Link
              href="/servicios/manchas-quemaduras-cicatrices"
              className="need-chip"
            >
              <span className="need-icon">✦</span>
              <div>
                <strong>Manchas y melasma</strong>
                <small>Terapias despigmentantes</small>
              </div>
              <span className="need-arrow">→</span>
            </Link>

            <Link
              href="/servicios/caida-del-cabello-alopecia"
              className="need-chip"
            >
              <span className="need-icon">✿</span>
              <div>
                <strong>Caída del cabello</strong>
                <small>Alopecia y estudio capilar</small>
              </div>
              <span className="need-arrow">→</span>
            </Link>

            <Link
              href="/servicios/evaluacion-lunares-quistes"
              className="need-chip"
            >
              <span className="need-icon">🔍</span>
              <div>
                <strong>Lunares y quistes</strong>
                <small>Control dermatoscópico</small>
              </div>
              <span className="need-arrow">→</span>
            </Link>

            <Link
              href="/servicios/toxina-botulinica-acido-hialuronico"
              className="need-chip"
            >
              <span className="need-icon">◈</span>
              <div>
                <strong>Líneas de expresión</strong>
                <small>Botox y ácido hialurónico</small>
              </div>
              <span className="need-arrow">→</span>
            </Link>

            <Link
              href="/servicios/hollywood-peeling-piel-solar"
              className="need-chip"
            >
              <span className="need-icon">✨</span>
              <div>
                <strong>Luminosidad y piel solar</strong>
                <small>Hollywood Peeling facial</small>
              </div>
              <span className="need-arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. TRATAMIENTOS DESTACADOS (hasta 8 elegidos en /cs-admin) */}
      <section id="tratamientos" className="section featured-treatments-section">
        <div className="container">
          <div className="section-header center reveal" data-effect="fade-up">
            <div className="eyebrow-lined">
              <span className="eyebrow-line" aria-hidden="true" />
              <span className="section-eyebrow">Tratamientos Destacados</span>
              <span className="eyebrow-line" aria-hidden="true" />
            </div>
            <h2 className="section-title">
              Consultas <em>Dermatológicas</em> &amp; <em>Estética</em>
            </h2>
            <p className="section-subtitle">
              Cada tratamiento comienza con una evaluación médica rigurosa para
              ofrecerte un plan seguro, personalizado y armónico.
            </p>
          </div>

          <div
            className={`treatments-grid ${
              featuredServices.length === 5 || featuredServices.length === 6
                ? "treatments-grid-3"
                : "treatments-grid-4"
            }`}
          >
            {featuredServices.slice(0, 8).map((service, idx) => {
              const imageUrl = getServiceImage(service.slug, service.imageUrl);
              return (
                <article key={service.id} className="featured-treatment-card reveal">
                  {imageUrl && (
                    <div className="featured-treatment-media">
                      <img src={imageUrl} alt={service.name} loading="lazy" />
                    </div>
                  )}
                  <div className="featured-treatment-body">
                    <div className="featured-treatment-badge" aria-hidden="true">
                      {idx === 0 && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4.5 4.5v5a4.5 4.5 0 0 0 9 0v-5" />
                          <path d="M9 14v2.5a4.5 4.5 0 0 0 9 0V12" />
                          <circle cx="18" cy="10" r="2" />
                        </svg>
                      )}
                      {idx === 1 && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 3l1.6 4.2L18 8.8l-4.4 1.6L12 14.6l-1.6-4.2L6 8.8l4.4-1.6L12 3z" />
                          <path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
                        </svg>
                      )}
                      {idx === 2 && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="11" cy="11" r="6.5" />
                          <path d="M16 16l4.5 4.5" />
                          <path d="M8.5 11a2.5 2.5 0 0 1 2.5-2.5" />
                        </svg>
                      )}
                      {idx >= 3 && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 9c2.5-1.5 5.5-1.5 8 0s5.5 1.5 8 0" />
                          <path d="M4 13.5c2.5-1.5 5.5-1.5 8 0s5.5 1.5 8 0" />
                          <path d="M4 18c2.5-1.5 5.5-1.5 8 0s5.5 1.5 8 0" />
                        </svg>
                      )}
                    </div>
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                    <Link
                      href={`/servicios/${service.slug}`}
                      className="featured-treatment-btn"
                    >
                      <span>Ver tratamiento</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="featured-cta-lined">
            <span className="eyebrow-line" aria-hidden="true" />
            <Link href="/servicios" className="btn btn-primary shimmer-btn featured-catalog-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span>Ver catálogo completo de servicios →</span>
            </Link>
            <span className="eyebrow-line" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* 6. NUESTRO ENFOQUE MÉDICO */}
      <section id="enfoque" className="section approach-section">
        <div className="container">
          <div className="section-header center reveal" data-effect="fade-up">
            <span className="section-eyebrow light">Criterio Clínico</span>
            <h2 className="section-title">
              Nuestro <em>Enfoque Médico</em>
            </h2>
            <p className="section-subtitle">
              Más allá de la estética superficial: cada indicación nace de un
              diagnóstico dermatológico real.
            </p>
          </div>

          <div className="approach-grid reveal" data-effect="fade-up">
            <article className="approach-card">
              <span className="approach-step">01 · Diagnóstico</span>
              <h3>Evaluación clínica inicial</h3>
              <p>
                Revisamos tu historia médica, síntomas y características de tu
                piel o cuero cabelludo antes de recomendar cualquier terapia.
              </p>
            </article>

            <article className="approach-card">
              <span className="approach-step">02 · Evaluación</span>
              <h3>Plan personalizado</h3>
              <p>
                Definimos un protocolo a medida según tu fototipo, edad y
                exposición solar en Iquique, priorizando seguridad y naturalidad.
              </p>
            </article>

            <article className="approach-card">
              <span className="approach-step">03 · Tratamiento</span>
              <h3>Ejecución y seguimiento</h3>
              <p>
                Procedimientos médicos realizados con respaldo SOCHIMCE, insumos
                certificados y acompañamiento posterior cercano.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 7. PROMOCIÓN VIGENTE (desde CS-ADMIN, solo aparece si hay 1 activa) */}
      <PromotionBanner promotion={activePromotion} />

      {/* 8. FAQ */}
      <section
        id="faq"
        className="section"
        style={{ paddingTop: "4.5rem", paddingBottom: "4.5rem" }}
      >
        <div className="container" style={{ maxWidth: "880px" }}>
          <div className="section-header center reveal" data-effect="fade-up">
            <span className="section-eyebrow">Preguntas Frecuentes</span>
            <h2 className="section-title">
              Dudas comunes sobre <em>dermatología y estética</em> en Iquique
            </h2>
            <p className="section-subtitle">
              Información clara antes de tu evaluación médica con el Dr. Cristian Sáez.
            </p>
          </div>

          <FaqAccordion items={HOME_FAQS} />

          <div className="section-cta-wrap" style={{ marginTop: "2rem" }}>
            <Link href="/guias" className="btn btn-outline">
              Leer guías de cuidado de la piel en Iquique →
            </Link>
          </div>
        </div>
      </section>

      {/* 8. UBICACIÓN, CONTACTO Y FORMULARIO CONECTADO */}
      <section id="contacto" className="section contact-section">
        <div className="container contact-grid">
          <div className="contact-info reveal" data-effect="fade-left">
            <span className="section-eyebrow">Agenda &amp; Ubicación</span>
            <h2 className="section-title">
              Te esperamos en <em>Iquique</em>
            </h2>
            <p className="body-text">
              Solicita tu consulta dermatológica completando el formulario. Recibirás
              un correo de confirmación y nuestro equipo se comunicará contigo a la
              brevedad.
            </p>

            <div className="info-cards">
              <div className="info-box">
                <div className="info-icon pin">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                  </svg>
                </div>
                <div>
                  <strong>Dirección</strong>
                  <p>Riquelme 776, oficina 303, Edificio Galeno, Iquique.</p>
                </div>
              </div>

              <div className="info-box">
                <div className="info-icon phone">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
                  </svg>
                </div>
                <div>
                  <strong>Reserva tu hora (Teléfono / WhatsApp)</strong>
                  <p>
                    <a href={`tel:${WHATSAPP_TEL}`}>{WHATSAPP_DISPLAY}</a>
                  </p>
                </div>
              </div>

              <div className="info-box">
                <div className="info-icon pin">🗓️</div>
                <div>
                  <strong>Horario de atención</strong>
                  <p>
                    Lunes a Viernes: {schedule.startTime} – {schedule.endTime} hrs
                    {schedule.allowSaturday && (
                      <>
                        <br />
                        Sábado: {schedule.saturdayStart} – {schedule.saturdayEnd} hrs
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="map-wrap">
              <iframe
                title="Mapa Clínica Sáez - Riquelme 776, Iquique"
                src="https://www.google.com/maps?q=Riquelme+776,+Iquique,+Chile&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="contact-form-card reveal" data-effect="fade-right">
            <h3>Solicitar hora o evaluación</h3>
            <p className="form-sub">
              Selecciona tu servicio o consulta estándar y recibe confirmación por
              correo.
            </p>
            <ContactForm services={services} />
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

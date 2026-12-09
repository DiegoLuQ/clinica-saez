import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";

export const metadata: Metadata = {
  title: "Dr. Cristian Sáez | Dermatólogo y Medicina Estética SOCHIMCE · Clínica Sáez Iquique",
  description:
    "Conoce al Dr. Cristian Sáez, dermatólogo y miembro SOCHIMCE en Iquique. Dermatología clínica y medicina estética responsable en Edificio Galeno, Riquelme 776.",
};

export default function QuienesSomosPage() {
  return (
    <>
      <Navbar />
      <ScrollEffects />

      <section className="qs-hero">
        <div className="qs-hero-photo reveal" data-effect="fade-right" aria-hidden="true" />

        <div className="container qs-hero-inner">
          <div className="qs-hero-copy reveal" data-effect="fade-left">
            <nav
              className="breadcrumbs"
              aria-label="Ruta"
              style={{ justifyContent: "flex-start" }}
            >
              <Link href="/">Inicio</Link>
              <span>/</span>
              <span>Quiénes Somos</span>
            </nav>

            <h1>
              Conoce la esencia
              <br />
              de <em>Clínica Sáez</em>
            </h1>

            <p className="qs-hero-lead">
              Somos un centro especializado en dermatología clínica y estética médica,
              comprometido con el cuidado integral de tu piel, la salud y tu bienestar.
            </p>

            <div className="qs-pillars">
              <div className="qs-pillar">
                <div className="qs-pillar-circle">
                  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="14" cy="9" r="3.5" />
                    <path d="M6.5 23c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5" />
                    <path d="M11 17.5l3 3 3-3" />
                  </svg>
                </div>
                <span>
                  Equipo médico
                  <br />
                  especializado
                </span>
              </div>

              <div className="qs-pillar-sep" aria-hidden="true" />

              <div className="qs-pillar">
                <div className="qs-pillar-circle">
                  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M7 6h14l4 6-11 12L3 12l4-6z" />
                    <path d="M3 12h22" />
                    <path d="M10 6l4 18 4-18" />
                  </svg>
                </div>
                <span>
                  Tecnología
                  <br />
                  de vanguardia
                </span>
              </div>

              <div className="qs-pillar-sep" aria-hidden="true" />

              <div className="qs-pillar">
                <div className="qs-pillar-circle">
                  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M22 5C14 6 8 12 6 22c9-2 15-8 16-17z" />
                    <path d="M22 5L11 16" />
                  </svg>
                </div>
                <span>
                  Tratamientos
                  <br />
                  seguros y personalizados
                </span>
              </div>

              <div className="qs-pillar-sep" aria-hidden="true" />

              <div className="qs-pillar">
                <div className="qs-pillar-circle">
                  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M14 23s-8-4.8-8-11a4.7 4.7 0 0 1 8-3.3A4.7 4.7 0 0 1 22 12c0 6.2-8 11-8 11z" />
                  </svg>
                </div>
                <span>
                  Enfoque en
                  <br />
                  bienestar integral
                </span>
              </div>
            </div>

            <Link href="/contacto" className="btn btn-primary">
              Agenda tu evaluación →
            </Link>
          </div>
        </div>
      </section>

      <section className="section about-section">
        <div className="container about-grid">
          <div className="about-card-visual reveal">
            <div
              className="specialist-photo-wrap"
              style={{ marginBottom: "1.25rem" }}
            >
              <img
                src="/imgs/webp/doc-cristiansaez.webp"
                alt="Dr. Cristian Sáez - Dermatólogo en Iquique"
                className="specialist-photo"
              />
            </div>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "2rem",
                color: "var(--olive-deep)",
                marginBottom: "0.5rem",
              }}
            >
              Dr. Cristian Sáez
            </h2>
            <p
              style={{
                color: "var(--gold)",
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontSize: "0.8rem",
                marginBottom: "1.2rem",
              }}
            >
              Dermatólogo · Miembro SOCHIMCE · Iquique
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.96rem" }}>
              Atención médica especializada en dermatología clínica y medicina
              estética facial, corporal y capilar en la Región de Tarapacá.
            </p>
          </div>

          <div className="about-copy reveal">
            <span className="section-tag">NUESTRA HISTORIA &amp; PROPÓSITO</span>
            <h2 className="section-title">
              Cuidado integral de la piel con criterio médico
            </h2>
            <p>
              Cada paciente llega con una historia, un tipo de piel y objetivos
              distintos. Por eso, en Clínica Sáez priorizamos una evaluación
              presencial detallada antes de recomendar cualquier procedimiento clínico
              o estético.
            </p>
            <p style={{ marginTop: "0.9rem" }}>
              Nuestro propósito es ofrecer soluciones médicas seguras para afecciones
              dermatológicas —como acné, manchas, lunares, alergias o alopecia— junto
              a medicina estética facial y corporal (toxina botulínica, ácido
              hialurónico, bioestimuladores, Hollywood Peeling y ozonoterapia en
              alianza con Vida Ozono) respetando la naturalidad de cada persona.
            </p>

            <div
              className="pillars-mini-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "1rem",
                marginTop: "1.75rem",
              }}
            >
              <div
                style={{
                  background: "var(--surface)",
                  padding: "1.1rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid rgba(56,71,53,0.1)",
                }}
              >
                <strong
                  style={{
                    color: "var(--olive-deep)",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Diagnóstico Preciso
                </strong>
                <span style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  Evaluación clínica basada en evidencia dermatológica.
                </span>
              </div>
              <div
                style={{
                  background: "var(--surface)",
                  padding: "1.1rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid rgba(56,71,53,0.1)",
                }}
              >
                <strong
                  style={{
                    color: "var(--olive-deep)",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Estética Natural
                </strong>
                <span style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  Resultados armónicos que potencian tu piel sin excesos.
                </span>
              </div>
              <div
                style={{
                  background: "var(--surface)",
                  padding: "1.1rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid rgba(56,71,53,0.1)",
                }}
              >
                <strong
                  style={{
                    color: "var(--olive-deep)",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Atención Cercana
                </strong>
                <span style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  Acompañamiento claro antes, durante y después de tu consulta.
                </span>
              </div>
              <div
                style={{
                  background: "var(--surface)",
                  padding: "1.1rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid rgba(56,71,53,0.1)",
                }}
              >
                <strong
                  style={{
                    color: "var(--olive-deep)",
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Ubicación Central
                </strong>
                <span style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  Riquelme 776, oficina 303, Edificio Galeno, Iquique.
                </span>
              </div>
            </div>

            <div
              style={{
                marginTop: "2rem",
                display: "flex",
                gap: "1rem",
                flexWrap: "wrap",
              }}
            >
              <Link href="/servicios" className="btn btn-primary shimmer-btn">
                Ver servicios
              </Link>
              <Link href="/experiencias" className="btn btn-outline">
                Conocer experiencias →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

interface TestimonialItem {
  id: number;
  name: string;
  initials: string;
  treatment: string;
  quote: string;
  stars: number;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 1,
    name: "María José R.",
    initials: "MJ",
    treatment: "Tratamiento del Acné",
    quote:
      "Excelente atención, profesionalismo y un plan de tratamiento que realmente se nota en mi piel.",
    stars: 5,
  },
  {
    id: 2,
    name: "Andrés M.",
    initials: "AM",
    treatment: "Manchas y Cicatrices",
    quote:
      "Me entregaron confianza desde la primera consulta. La evaluación fue muy completa y los resultados superaron mis expectativas.",
    stars: 5,
  },
  {
    id: 3,
    name: "Carolina V.",
    initials: "CV",
    treatment: "Hollywood Peeling",
    quote:
      "El equipo es muy cercano y profesional. Mi piel se ve más luminosa y saludable sin perder su naturalidad.",
    stars: 5,
  },
  {
    id: 4,
    name: "Ignacio T.",
    initials: "IT",
    treatment: "Evaluación de Lunares",
    quote:
      "Control preventivo muy minucioso en Edificio Galeno. El Dr. Sáez explica todo con mucha claridad y calma.",
    stars: 5,
  },
  {
    id: 5,
    name: "Valentina P.",
    initials: "VP",
    treatment: "Salud Capilar",
    quote:
      "Noté una mejora real en la densidad y fuerza de mi cabello gracias al diagnóstico médico y seguimiento constante.",
    stars: 5,
  },
];

export default function ExperiencesSection() {
  const [startIndex, setStartIndex] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareName, setShareName] = useState("");
  const [shareTreatment, setShareTreatment] = useState("Consulta Dermatológica");
  const [shareComment, setShareComment] = useState("");

  const visibleCards: TestimonialItem[] = [];
  for (let i = 0; i < 3; i++) {
    visibleCards.push(TESTIMONIALS[(startIndex + i) % TESTIMONIALS.length]);
  }

  const handlePrev = () => {
    setStartIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const handleShareSubmit = (e: FormEvent) => {
    e.preventDefault();
    const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "56939330916";
    const msg = `Hola Clínica Sáez, quiero compartir mi experiencia:\n• Paciente: ${shareName}\n• Tratamiento: ${shareTreatment}\n• Testimonio: "${shareComment}"`;
    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setShareOpen(false);
    setShareName("");
    setShareComment("");
  };

  return (
    <>
      <section className="exp-hero">
        <div className="exp-hero-photo reveal" data-effect="fade-right" aria-hidden="true" />
        <div className="exp-hero-scrim" aria-hidden="true" />

        <div className="container exp-hero-inner">
          <div className="exp-hero-copy reveal" data-effect="fade-left">
            <nav
              className="breadcrumbs"
              aria-label="Ruta"
              style={{ justifyContent: "flex-start" }}
            >
              <Link href="/">Inicio</Link>
              <span>/</span>
              <span>Experiencias</span>
            </nav>

            <h1>
              Experiencias <em>Reales</em>
            </h1>

            <p className="exp-hero-lead">
              Conoce las experiencias de quienes han confiado en Clínica Sáez y hoy
              disfrutan de una piel más saludable, firme y en equilibrio.
            </p>

            <div className="exp-pillars">
              <div className="exp-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M14 3l3.1 6.3 7 1-5 4.9 1.2 6.9L14 18.8 7.7 22.1 8.9 15.2 3.9 10.3l7-1L14 3z" />
                </svg>
                <span>
                  Resultados
                  <br />
                  visibles
                </span>
              </div>

              <div className="exp-pillar-sep" aria-hidden="true" />

              <div className="exp-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M14 23s-8-4.8-8-11a4.7 4.7 0 0 1 8-3.3A4.7 4.7 0 0 1 22 12c0 6.2-8 11-8 11z" />
                </svg>
                <span>
                  Atención
                  <br />
                  personalizada
                </span>
              </div>

              <div className="exp-pillar-sep" aria-hidden="true" />

              <div className="exp-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M22 5C14 6 8 12 6 22c9-2 15-8 16-17z" />
                  <path d="M22 5L11 16" />
                </svg>
                <span>
                  Experiencia
                  <br />
                  segura
                </span>
              </div>

              <div className="exp-pillar-sep" aria-hidden="true" />

              <div className="exp-pillar">
                <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="11" cy="9" r="3.5" />
                  <path d="M4.5 22c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6" />
                  <circle cx="19" cy="10" r="2.5" />
                  <path d="M18.5 16c2.8.4 4.8 2.5 4.8 5.5" />
                </svg>
                <span>
                  Pacientes
                  <br />
                  satisfechos
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShareOpen(true)}
            >
              Comparte tu experiencia →
            </button>
          </div>
        </div>
      </section>

      <section className="exp-carousel-section">
        <div className="container">
          <div className="exp-carousel-shell reveal" data-effect="fade-up">
            <button
              type="button"
              className="exp-nav-btn"
              onClick={handlePrev}
              aria-label="Testimonio anterior"
            >
              ←
            </button>

            <div className="exp-carousel-grid">
              {visibleCards.map((item) => (
                <article key={item.id} className="exp-card">
                  <div className="exp-avatar" aria-hidden="true">
                    {item.initials}
                  </div>
                  <div className="exp-card-content">
                    <span className="exp-quote-mark" aria-hidden="true">
                      “
                    </span>
                    <p className="exp-quote-text">“{item.quote}”</p>
                    <div className="exp-stars" aria-label={`${item.stars} estrellas`}>
                      {"★".repeat(item.stars)}
                    </div>
                    <div className="exp-card-footer">
                      <strong>{item.name}</strong>
                      <span className="exp-treatment-pill">{item.treatment}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="exp-nav-btn"
              onClick={handleNext}
              aria-label="Siguiente testimonio"
            >
              →
            </button>
          </div>

          <div className="exp-dots" role="tablist" aria-label="Testimonios">
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                aria-label={`Ver desde testimonio ${idx + 1}`}
                className={`exp-dot ${startIndex === idx ? "active" : ""}`}
                onClick={() => setStartIndex(idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {shareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(16, 24, 16, 0.72)",
            backdropFilter: "blur(6px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <div
            style={{
              width: "min(100%, 480px)",
              background: "#f7f5f0",
              color: "#243022",
              borderRadius: "22px",
              padding: "2rem",
              border: "1.5px solid #c8a870",
              boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
              }}
            >
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.85rem",
                  margin: 0,
                }}
              >
                Comparte tu experiencia
              </h2>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setShareOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleShareSubmit}>
              <div className="form-group">
                <input
                  type="text"
                  value={shareName}
                  onChange={(e) => setShareName(e.target.value)}
                  placeholder="Tu nombre (Ej: Camila R.) *"
                  required
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  value={shareTreatment}
                  onChange={(e) => setShareTreatment(e.target.value)}
                  placeholder="Tratamiento realizado *"
                  required
                />
              </div>
              <div className="form-group">
                <textarea
                  rows={3}
                  value={shareComment}
                  onChange={(e) => setShareComment(e.target.value)}
                  placeholder="Cuéntanos cómo fue tu atención en Clínica Sáez *"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full">
                Enviar experiencia por WhatsApp →
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

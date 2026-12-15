import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";
import ContactForm from "@/components/ContactForm";
import FaqAccordion from "@/components/FaqAccordion";
import { getPublicServices } from "@/lib/public-data";
import { getScheduleConfig } from "@/lib/schedule";
import { getWhatsAppUrl, WHATSAPP_DISPLAY, WHATSAPP_TEL } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contacto y Reserva de Hora en Iquique | Clínica Sáez · Dr. Cristian Sáez",
  description:
    "Agenda tu evaluación o consulta dermatológica en Clínica Sáez con el Dr. Cristian Sáez. Riquelme 776, oficina 303, Edificio Galeno, Iquique.",
};

const CONTACT_FAQS = [
  {
    question: "¿Cómo agendo una hora en Clínica Sáez?",
    answer:
      `Completa el formulario eligiendo tu servicio o consulta dermatológica estándar, día y hora. Recibirás tu código de reserva por correo y podrás confirmarla directo por WhatsApp al ${WHATSAPP_DISPLAY}.`,
  },
  {
    question: "¿Dónde está ubicada exactamente la consulta?",
    answer:
      "Atendemos en Riquelme 776, oficina 303, Edificio Galeno, pleno centro de Iquique.",
  },
  {
    question: "¿Atienden a adultos y adolescentes?",
    answer:
      "Sí, el Dr. Cristian Sáez atiende dermatología clínica y estética médica para adultos y adolescentes según evaluación clínica.",
  },
];

export default async function ContactoPage({
  searchParams,
}: {
  searchParams: Promise<{ tratamiento?: string }>;
}) {
  const [services, schedule, params] = await Promise.all([
    getPublicServices(),
    getScheduleConfig(),
    searchParams,
  ]);

  return (
    <>
      <Navbar />
      <ScrollEffects />

      <section className="contact-editorial-section">
        <div className="contact-arch-photo" aria-hidden="true" />

        <div className="contact-editorial-container">
          <div className="contact-left-col reveal" data-effect="fade-left">
            <span className="section-eyebrow">Ubicación &amp; Contacto</span>
            <h1 className="section-title">
              Clínica Sáez
              <br />
              <em>Edificio Galeno, Iquique</em>
            </h1>
            <p className="body-text">
              Estamos aquí para ayudarte a cuidar tu piel.{" "}
              <strong>Contáctanos</strong> o agenda tu evaluación médica de forma
              online.
            </p>

            <div className="contact-mini-cards">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-mini-card"
              >
                <div className="contact-mini-icon">💬</div>
                <strong>WhatsApp</strong>
                <p>{WHATSAPP_DISPLAY}</p>
                <small>Respuesta rápida</small>
              </a>

              <a href={`tel:${WHATSAPP_TEL}`} className="contact-mini-card">
                <div className="contact-mini-icon">📞</div>
                <strong>Teléfono</strong>
                <p>{WHATSAPP_DISPLAY}</p>
                <small>Consultas y coordinación</small>
              </a>

              <div className="contact-mini-card">
                <div className="contact-mini-icon">📍</div>
                <strong>Dirección</strong>
                <p>Riquelme 776, oficina 303, Edificio Galeno, Iquique.</p>
              </div>
            </div>

            <div className="contact-hours-bar">
              <div className="contact-hours-title">
                <span>🗓️</span>
                <span>Horario de atención</span>
              </div>
              <div className="contact-hours-times">
                <div>
                  Lunes a Viernes: {schedule.startTime} – {schedule.endTime} hrs
                </div>
                {schedule.allowSaturday && (
                  <div>
                    Sábado: {schedule.saturdayStart} – {schedule.saturdayEnd} hrs
                  </div>
                )}
              </div>
            </div>

            <div className="contact-map-card">
              <div className="contact-map-pin-card">
                <span className="pin-badge">🏢</span>
                <div>
                  <small>Estamos en</small>
                  <strong>Edificio Galeno</strong>
                </div>
              </div>
              <iframe
                title="Mapa Clínica Sáez - Riquelme 776, Edificio Galeno, Iquique"
                src="https://www.google.com/maps?q=Riquelme+776,+Iquique,+Chile&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href="https://www.google.com/maps/search/?api=1&query=Riquelme+776,+Edificio+Galeno,+Iquique,+Chile"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-map-link"
              >
                Ver en Google Maps ↗
              </a>
            </div>
          </div>

          <div className="contact-form-shell reveal" data-effect="fade-right">
            <div className="contact-form-head">
              <svg
                className="contact-form-leaf"
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M110 10C65 20 35 55 15 105C65 90 95 55 110 10Z"
                  fill="#6E7D65"
                  opacity="0.35"
                />
                <path
                  d="M110 10C80 45 50 75 15 105"
                  stroke="#C8A870"
                  strokeWidth="1.2"
                  opacity="0.55"
                />
              </svg>
              <h2>Agenda tu evaluación</h2>
              <p>
                Completa el formulario y nuestro equipo te contactará para confirmar
                tu hora.
              </p>
            </div>
            <div className="contact-form-body">
              <ContactForm
                services={services}
                initialServiceName={params.tratamiento}
              />
              <p className="form-privacy-note">
                🔒 Tus datos están protegidos y serán utilizados solo para gestionar tu
                solicitud.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="section"
        style={{ paddingTop: "3.5rem", paddingBottom: "4.5rem" }}
      >
        <div className="container" style={{ maxWidth: "860px" }}>
          <div className="section-header center reveal" data-effect="fade-up">
            <span className="section-eyebrow">Preguntas Frecuentes</span>
            <h2 className="section-title">
              Información útil <em>antes de tu visita</em>
            </h2>
          </div>
          <FaqAccordion items={CONTACT_FAQS} />
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

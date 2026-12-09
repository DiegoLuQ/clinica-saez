import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollEffects from "@/components/ScrollEffects";
import ExperiencesSection from "@/components/ExperiencesSection";

export const metadata: Metadata = {
  title: "Experiencias Reales y Resultados Clínicos en Iquique | Clínica Sáez",
  description:
    "Conoce la experiencia de atención en Clínica Sáez, testimonios de pacientes y nuestro protocolo paso a paso con el Dr. Cristian Sáez en Iquique.",
};

export default function ExperienciasPage() {
  return (
    <>
      <Navbar />
      <ScrollEffects />

      <ExperiencesSection />

      <section className="section">
        <div className="container">
          <div className="section-header center reveal">
            <span className="section-eyebrow">Recorrido del Paciente</span>
            <h2 className="section-title">Tu experiencia paso a paso</h2>
          </div>

          <div className="process-steps">
            <article className="step-card reveal">
              <div className="step-num">01</div>
              <h4>Solicitud &amp; Agenda</h4>
              <p>
                Eliges tu servicio o consulta en la web y recibes confirmación con
                código por correo o WhatsApp.
              </p>
            </article>

            <article className="step-card reveal">
              <div className="step-num">02</div>
              <h4>Diagnóstico Clínico</h4>
              <p>
                Evaluación presencial minuciosa con el Dr. Cristian Sáez en Riquelme
                776, Of. 303.
              </p>
            </article>

            <article className="step-card reveal">
              <div className="step-num">03</div>
              <h4>Protocolo Personalizado</h4>
              <p>
                Plan dermatológico o estético diseñado según tu piel, objetivos y
                exposición solar.
              </p>
            </article>

            <article className="step-card reveal">
              <div className="step-num">04</div>
              <h4>Seguimiento Médico</h4>
              <p>
                Control evolutivo cercano para cuidar la salud, luminosidad y armonía
                en el tiempo.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="banner-quote reveal" data-effect="scale-reveal">
        <div className="container">
          <p className="banner-kicker">CLÍNICA SÁEZ · IQUIQUE</p>
          <h2>
            “La confianza nace de escuchar al paciente y trabajar con criterio médico.”
          </h2>
          <div style={{ marginTop: "1.75rem" }}>
            <Link href="/contacto" className="btn btn-primary shimmer-btn">
              Agendar mi evaluación →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

/* eslint-disable @next/next/no-img-element */
import { getWhatsAppUrl, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

export default function UnderConstructionView() {
  return (
    <div className="uc-shell">
      <div className="uc-bg-photo" aria-hidden="true" />
      <div className="uc-bg-scrim" aria-hidden="true" />

      <header className="uc-top-bar">
        <img
          src="/imgs/webp/logo-rectangular-saez.webp"
          alt="Clínica Sáez · Dr. Cristian Sáez"
          className="uc-brand-logo"
        />
        <span className="uc-status-pill">
          <span className="uc-pulse-dot" aria-hidden="true" />
          Sitio en construcción
        </span>
      </header>

      <main className="uc-hero-center">
        <div className="uc-logo-emblem">
          <img src="/imgs/webp/logoSaez.webp" alt="Emblema Clínica Sáez" />
        </div>

        <p className="uc-brand-title">CLÍNICA SÁEZ</p>
        <div className="uc-brand-sub">
          <span />
          <small>DERMATOLOGÍA &amp; ESTÉTICA</small>
          <span />
        </div>

        <h1 className="uc-title">
          Nuestro sitio web está
          <br />
          <em>en construcción</em>
        </h1>

        <p className="uc-lead">
          Estamos preparando una nueva experiencia digital para acompañarte en
          dermatología clínica y medicina estética con el{" "}
          <strong>Dr. Cristian Sáez</strong> en Iquique. Mientras tanto, seguimos
          atendiendo y agendando horas directamente por WhatsApp.
        </p>

        <a
          href={getWhatsAppUrl(
            "Hola Clínica Sáez, me gustaría agendar una consulta con el Dr. Cristian Sáez."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="uc-wa-cta"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12.03 2c-5.52 0-10 4.48-10 10 0 1.77.46 3.5 1.34 5.02L2 22l5.12-1.34A9.94 9.94 0 0 0 12.03 22c5.52 0 10-4.48 10-10s-4.48-10-10-10zm5.82 14.12c-.25.7-1.44 1.34-1.99 1.41-.5.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.59-.38.79-.38h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.4-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.18 1.42z" />
          </svg>
          <span>Agendar por WhatsApp</span>
        </a>

        <div className="uc-clinic-meta">
          <span>
            <strong>Dirección:</strong> Riquelme 776, Of. 303, Edificio Galeno,
            Iquique
          </span>
          <span>
            <strong>Teléfono:</strong> {WHATSAPP_DISPLAY}
          </span>
        </div>
      </main>

      <footer className="uc-footer">
        <div className="uc-footer-inner">
          <div className="uc-footer-info">
            <strong>Clínica Sáez</strong> · Dr. Cristian Sáez · Dermatólogo
          </div>
          <a
            href="https://diegoluque.cl"
            target="_blank"
            rel="noopener noreferrer"
            className="uc-footer-credit-dl"
          >
            ⚡ <strong>diegoluque.cl</strong> lo está desarrollando
          </a>
        </div>
      </footer>
    </div>
  );
}

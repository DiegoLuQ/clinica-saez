import Link from "next/link";
import { getWhatsAppUrl, WHATSAPP_DISPLAY } from "@/lib/whatsapp";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col-brand">
            <strong className="footer-brand">Clínica Sáez</strong>
            <p className="footer-role">
              Dr. Cristian Sáez · Dermatólogo &amp; Medicina Estética (SOCHIMCE)
            </p>
            <p className="footer-desc">
              Diagnóstico dermatológico preciso y medicina estética facial,
              corporal y capilar en el corazón de Iquique.
            </p>
          </div>

          <div className="footer-col-links">
            <h4 className="footer-heading">Navegación</h4>
            <ul className="footer-nav-list">
              <li>
                <Link href="/">Inicio</Link>
              </li>
              <li>
                <Link href="/servicios">Servicios</Link>
              </li>
              <li>
                <Link href="/quienes-somos">Quiénes Somos</Link>
              </li>
              <li>
                <Link href="/experiencias">Experiencias</Link>
              </li>
              <li>
                <Link href="/guias">Guías Médicas</Link>
              </li>
              <li>
                <Link href="/contacto">Contacto y Reserva</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col-contact">
            <h4 className="footer-heading">Ubicación &amp; Contacto</h4>
            <p className="footer-addr">
              Riquelme 776, oficina 303, Edificio Galeno, Iquique.
            </p>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-wa"
            >
              WhatsApp: {WHATSAPP_DISPLAY}
            </a>
            <a href="mailto:contacto@clinicasaez.cl" className="footer-mail">
              contacto@clinicasaez.cl
            </a>
            <span className="footer-alliance">
              Alianza clínica en Ozonoterapia: Vida Ozono
            </span>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            © {year} Clínica Sáez. Todos los derechos reservados.
          </p>
          <a
            href="https://diegoluque.cl"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-credit-dl"
          >
            ⚡ Desarrollado por <strong>diegoluque.cl</strong>
          </a>
        </div>
      </div>
    </footer>
  );
}

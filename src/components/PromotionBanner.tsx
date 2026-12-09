interface PromotionData {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  whatsappMessage: string;
  startDate: string;
  endDate: string;
}

function formatShortDate(isoDate: string): string {
  const clean = isoDate.slice(0, 10);
  const [y, m, d] = clean.split("-");
  return `${d}/${m}/${y}`;
}

export default function PromotionBanner({
  promotion,
}: {
  promotion: PromotionData | null;
}) {
  if (!promotion) return null;

  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "56939330916";
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    promotion.whatsappMessage
  )}`;

  return (
    <section id="promocion" className="promo-section">
      <div className="container">
        <div className="promo-card reveal" data-effect="fade-up">
          <div className="promo-media">
            <img src={promotion.imageUrl} alt={promotion.title} />
          </div>
          <div className="promo-body">
            <span className="section-eyebrow light">Promoción Vigente</span>
            <h2>{promotion.title}</h2>
            <div className="promo-dates">
              Válida desde {formatShortDate(promotion.startDate)} hasta antes del{" "}
              {formatShortDate(promotion.endDate)}
            </div>
            <p>{promotion.description}</p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-pill"
            >
              <span>Consultar promoción por WhatsApp</span>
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
      </div>
    </section>
  );
}

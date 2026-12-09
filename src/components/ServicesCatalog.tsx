"use client";

import { useState } from "react";
import Link from "next/link";

export interface PublicServiceItem {
  id: number;
  name: string;
  slug: string;
  category: string;
  icon: string;
  description: string;
  price: number | null;
  imageUrl?: string | null;
}

const FILTERS = [
  { key: "todos", label: "Todos los tratamientos" },
  { key: "clinica", label: "Dermatología Clínica" },
  { key: "estetica", label: "Estética Facial" },
  { key: "corporal", label: "Corporal & Ozono" },
  { key: "procedimientos", label: "Procedimientos Menores" },
];

function formatClp(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ServicesCatalog({
  services,
  initialCategory = "todos",
}: {
  services: PublicServiceItem[];
  initialCategory?: string;
}) {
  const validInitial = FILTERS.some((f) => f.key === initialCategory)
    ? initialCategory
    : "todos";
  const [activeFilter, setActiveFilter] = useState(validInitial);

  const visibleServices =
    activeFilter === "todos"
      ? services
      : services.filter((s) => s.category === activeFilter);

  return (
    <>
      <div
        className="service-filters reveal"
        data-effect="fade-up"
        role="group"
        aria-label="Filtrar servicios por categoría"
      >
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`filter-pill ${activeFilter === f.key ? "active" : ""}`}
            onClick={() => setActiveFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="treatments-grid reveal" data-effect="fade-up">
        {visibleServices.map((service) => (
          <article
            key={service.id}
            className={
              service.imageUrl ? "featured-treatment-card" : "treatment-card"
            }
          >
            {service.imageUrl ? (
              <>
                <div className="featured-treatment-media">
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    loading="lazy"
                  />
                </div>
                <div className="featured-treatment-body">
                  <div className="featured-treatment-badge" aria-hidden="true">
                    <span style={{ fontSize: "1.05rem", lineHeight: 1 }}>
                      {service.icon}
                    </span>
                  </div>
                  <h3>{service.name}</h3>
                  {service.price != null && (
                    <p
                      style={{
                        fontWeight: 700,
                        color: "var(--olive-deep)",
                        marginBottom: "0.4rem",
                        flex: "none",
                      }}
                    >
                      Valor consulta: {formatClp(service.price)}
                    </p>
                  )}
                  <p>{service.description}</p>
                  <div className="treatment-card-actions">
                    <Link
                      href={`/servicios/${service.slug}`}
                      className="featured-treatment-btn"
                    >
                      <span>Ver ficha</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                      href={`/contacto?tratamiento=${encodeURIComponent(service.name)}`}
                      className="card-link card-link-muted"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      Agendar →
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="treatment-icon">{service.icon}</div>
                <h3>{service.name}</h3>
                {service.price != null && (
                  <p
                    style={{
                      fontWeight: 700,
                      color: "var(--olive-deep)",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Valor consulta: {formatClp(service.price)}
                  </p>
                )}
                <p>{service.description}</p>
                <div className="treatment-card-actions">
                  <Link href={`/servicios/${service.slug}`} className="card-link">
                    Ver ficha →
                  </Link>
                  <Link
                    href={`/contacto?tratamiento=${encodeURIComponent(service.name)}`}
                    className="card-link card-link-muted"
                  >
                    Agendar →
                  </Link>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

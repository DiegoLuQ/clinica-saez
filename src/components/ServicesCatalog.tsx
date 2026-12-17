"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PriceOption, PublicCategory } from "@/lib/public-data";

export interface PublicServiceItem {
  id: number;
  name: string;
  slug: string;
  category: string;
  icon: string;
  description: string;
  price: number | null;
  priceOptions?: PriceOption[];
  highlights?: string[];
  imageUrl?: string | null;
  showPrice?: boolean;
}

const DEFAULT_FILTERS = [
  { key: "todos", label: "Todos" },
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

function getPriceSummary(service: PublicServiceItem): string | null {
  const opts = service.priceOptions ?? [];
  if (opts.length > 0) {
    const minPrice = Math.min(...opts.map((o) => o.price));
    return opts.length > 1
      ? `Desde ${formatClp(minPrice)}`
      : `${opts[0].label}: ${formatClp(opts[0].price)}`;
  }
  if (service.price != null) {
    return `Valor: ${formatClp(service.price)}`;
  }
  return null;
}

export default function ServicesCatalog({
  services,
  categories = [],
  initialCategory = "todos",
}: {
  services: PublicServiceItem[];
  categories?: PublicCategory[];
  initialCategory?: string;
}) {
  const filters = useMemo(() => {
    if (categories.length === 0) return DEFAULT_FILTERS;
    return [
      { key: "todos", label: "Todos" },
      ...categories.map((c) => ({ key: c.slug, label: c.name })),
    ];
  }, [categories]);

  const categoryLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of filters) {
      if (f.key !== "todos") map[f.key] = f.label;
    }
    return map;
  }, [filters]);

  const validInitial = filters.some((f) => f.key === initialCategory)
    ? initialCategory
    : "todos";
  const [activeFilter, setActiveFilter] = useState(validInitial);
  const [searchQuery, setSearchQuery] = useState("");

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { todos: services.length };
    for (const s of services) {
      counts[s.category] = (counts[s.category] ?? 0) + 1;
    }
    return counts;
  }, [services]);

  const handleFilterChange = (categoryKey: string) => {
    setActiveFilter(categoryKey);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (categoryKey === "todos") {
        url.searchParams.delete("categoria");
      } else {
        url.searchParams.set("categoria", categoryKey);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  const visibleServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((s) => {
      if (activeFilter !== "todos" && s.category !== activeFilter) return false;
      if (!q) return true;
      const inName = s.name.toLowerCase().includes(q);
      const inDesc = s.description.toLowerCase().includes(q);
      const inHighlights = (s.highlights ?? []).some((h) =>
        h.toLowerCase().includes(q)
      );
      return inName || inDesc || inHighlights;
    });
  }, [services, activeFilter, searchQuery]);

  return (
    <>
      <div className="catalog-toolbar reveal" data-effect="fade-up">
        <div
          className="service-filters"
          role="group"
          aria-label="Filtrar servicios por categoría"
        >
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`filter-pill ${activeFilter === f.key ? "active" : ""}`}
              onClick={() => handleFilterChange(f.key)}
            >
              <span>{f.label}</span>
              <span className="filter-count">{categoryCounts[f.key] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="catalog-search-wrap">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar tratamiento (ej. bioestimulador, acné, labios...)"
            aria-label="Buscar tratamientos"
            className="catalog-search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="catalog-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="Limpiar búsqueda"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {visibleServices.length === 0 ? (
        <div className="catalog-empty">
          <p>
            No encontramos tratamientos que coincidan con{" "}
            <strong>&ldquo;{searchQuery}&rdquo;</strong>.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSearchQuery("");
              handleFilterChange("todos");
            }}
          >
            Ver todos los tratamientos
          </button>
        </div>
      ) : (
        <div className="treatments-grid reveal" data-effect="fade-up">
          {visibleServices.map((service) => {
            const priceLabel =
              service.showPrice === false ? null : getPriceSummary(service);
            const highlights = (service.highlights ?? []).slice(0, 3);
            const optionsCount =
              service.showPrice === false
                ? 0
                : (service.priceOptions ?? []).length;

            return (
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
                      <span className="service-cat-tag">
                        {categoryLabels[service.category] ?? service.category}
                      </span>
                      <h3>{service.name}</h3>
                      {priceLabel && (
                        <div className="service-price-row">
                          <span className="service-price-pill">{priceLabel}</span>
                          {optionsCount > 1 && (
                            <span className="service-options-pill">
                              {optionsCount} opciones
                            </span>
                          )}
                        </div>
                      )}
                      <p>{service.description}</p>
                      {highlights.length > 0 && (
                        <ul className="service-highlights-mini">
                          {highlights.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                      )}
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
                    <span className="service-cat-tag">
                      {categoryLabels[service.category] ?? service.category}
                    </span>
                    <h3>{service.name}</h3>
                    {priceLabel && (
                      <div className="service-price-row">
                        <span className="service-price-pill">{priceLabel}</span>
                        {optionsCount > 1 && (
                          <span className="service-options-pill">
                            {optionsCount} opciones
                          </span>
                        )}
                      </div>
                    )}
                    <p>{service.description}</p>
                    {highlights.length > 0 && (
                      <ul className="service-highlights-mini">
                        {highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    )}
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
            );
          })}
        </div>
      )}
    </>
  );
}

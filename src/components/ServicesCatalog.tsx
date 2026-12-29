"use client";

import { useEffect, useMemo, useState } from "react";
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
  imagePosition?: string | null;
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
  initialCategory = "",
}: {
  services: PublicServiceItem[];
  categories?: PublicCategory[];
  initialCategory?: string;
}) {
  const categoryList = useMemo(() => {
    if (categories.length === 0) {
      return DEFAULT_FILTERS.filter((f) => f.key !== "todos").map((f, idx) => ({
        id: idx + 1,
        slug: f.key,
        name: f.label,
        description: null,
        imageUrl: null,
        sortOrder: idx + 1,
      }));
    }
    return categories;
  }, [categories]);

  const filters = useMemo(
    () => [
      { key: "todos", label: "Todos" },
      ...categoryList.map((c) => ({ key: c.slug, label: c.name })),
    ],
    [categoryList]
  );

  const categoryLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categoryList) {
      map[c.slug] = c.name;
    }
    return map;
  }, [categoryList]);

  const validInitial =
    initialCategory &&
    (initialCategory === "todos" ||
      categoryList.some((c) => c.slug === initialCategory) ||
      services.some((s) => s.category === initialCategory))
      ? initialCategory
      : null;

  const [selectedCategory, setSelectedCategory] = useState<string | null>(validInitial);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setSelectedCategory(validInitial);
  }, [validInitial]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { todos: services.length };
    for (const s of services) {
      counts[s.category] = (counts[s.category] ?? 0) + 1;
    }
    return counts;
  }, [services]);

  const handleFilterChange = (categoryKey: string | null) => {
    setSelectedCategory(categoryKey);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (!categoryKey || categoryKey === "todos") {
        url.searchParams.delete("categoria");
      } else {
        url.searchParams.set("categoria", categoryKey);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  const hasSearch = searchQuery.trim().length > 0;
  const showServicesList = selectedCategory !== null || hasSearch;

  const visibleServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((s) => {
      if (selectedCategory && selectedCategory !== "todos" && s.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const inName = s.name.toLowerCase().includes(q);
      const inDesc = s.description.toLowerCase().includes(q);
      const inCat = (categoryLabels[s.category] || "").toLowerCase().includes(q);
      const inHighlights = (s.highlights ?? []).some((h) =>
        h.toLowerCase().includes(q)
      );
      return inName || inDesc || inCat || inHighlights;
    });
  }, [services, selectedCategory, searchQuery, categoryLabels]);

  const activeCategoryObj =
    selectedCategory && selectedCategory !== "todos"
      ? categoryList.find((c) => c.slug === selectedCategory) ?? null
      : null;

  return (
    <>
      <div className="catalog-toolbar reveal" data-effect="fade-up">
        <div className="catalog-search-wrap">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar tratamiento por palabra clave (ej. bioestimulador, acné, ozono...)"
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

        {showServicesList && (
          <div
            className="service-filters"
            role="group"
            aria-label="Filtrar servicios por categoría"
          >
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter-pill ${selectedCategory === f.key ? "active" : ""}`}
                onClick={() => handleFilterChange(f.key)}
              >
                <span>{f.label}</span>
                <span className="filter-count">{categoryCounts[f.key] ?? 0}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {!showServicesList ? (
        <div className="svc-cat-cards-grid">
          {categoryList.map((cat) => {
            const count = categoryCounts[cat.slug] ?? 0;
            return (
              <button
                key={cat.slug}
                type="button"
                className={`svc-cat-card ${cat.imageUrl ? "has-image" : ""}`}
                onClick={() => handleFilterChange(cat.slug)}
              >
                {cat.imageUrl && (
                  <div className="svc-cat-card-media">
                    <img src={cat.imageUrl} alt={cat.name} loading="lazy" />
                  </div>
                )}
                <div className="svc-cat-card-content">
                  <div className="svc-cat-card-top">
                    <span className="svc-cat-card-count">
                      {count} {count === 1 ? "tratamiento" : "tratamientos"}
                    </span>
                  </div>
                  <h3>{cat.name}</h3>
                  <p>
                    {cat.description ||
                      "Explora los procedimientos y evaluaciones médicas disponibles en esta especialidad."}
                  </p>
                  <span className="svc-cat-card-link">Ver tratamientos →</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="svc-active-bar">
            <button
              type="button"
              className="btn-secondary svc-back-cats-btn"
              onClick={() => {
                setSearchQuery("");
                handleFilterChange(null);
              }}
            >
              ← Ver todas las categorías
            </button>
            {activeCategoryObj && (
              <div className="svc-active-cat-info">
                <strong>{activeCategoryObj.name}</strong>
                {activeCategoryObj.description && (
                  <span> · {activeCategoryObj.description}</span>
                )}
              </div>
            )}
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
        <div className="svc-ref-grid">
          {visibleServices.map((service) => {
            const priceLabel =
              service.showPrice === false ? null : getPriceSummary(service);
            const highlights = (service.highlights ?? []).slice(0, 3);
            const optionsCount =
              service.showPrice === false
                ? 0
                : (service.priceOptions ?? []).length;

            return (
              <article key={service.id} className="svc-ref-card">
                <div
                  className={`svc-ref-media ${
                    service.imageUrl ? "" : "svc-ref-media-empty"
                  }`}
                >
                  {service.imageUrl && (
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      loading="lazy"
                      style={{
                        objectPosition: service.imagePosition || "50% 25%",
                      }}
                    />
                  )}
                </div>

                <div className="svc-ref-body">
                  <div className="svc-ref-badge" aria-hidden="true">
                    <span>{service.icon}</span>
                  </div>

                  <span className="svc-ref-cat">
                    {categoryLabels[service.category] ?? service.category}
                  </span>

                  <h3 className="svc-ref-title">{service.name}</h3>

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

                  <p className="svc-ref-desc">{service.description}</p>

                  {highlights.length > 0 && (
                    <ul className="svc-ref-highlights">
                      {highlights.map((h) => (
                        <li key={h}>
                          <span className="svc-ref-check" aria-hidden="true">
                            ✓
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="svc-ref-actions">
                    <Link
                      href={`/contacto?tratamiento=${encodeURIComponent(service.name)}`}
                      className="svc-ref-cta"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="3" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                      <span>Agendar evaluación →</span>
                    </Link>
                    <Link
                      href={`/servicios/${service.slug}`}
                      className="svc-ref-more"
                    >
                      Conocer tratamiento
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
          )}
        </>
      )}
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

interface GuideArticle {
  id: string;
  category:
    | "Cuidado de la Piel"
    | "Tratamientos"
    | "Piel Solar"
    | "Cabello"
    | "Bienestar";
  title: string;
  summary: string;
  readTime: string;
  treatmentQuery: string;
  accentGradient: string;
  icon: string;
  sections: { heading: string; text: string }[];
}

const CATEGORIES = [
  "Todas",
  "Cuidado de la Piel",
  "Tratamientos",
  "Piel Solar",
  "Cabello",
  "Bienestar",
] as const;

const GUIDES: GuideArticle[] = [
  {
    id: "sol-iquique",
    category: "Piel Solar",
    title: "Cómo proteger tu piel del sol en Iquique",
    summary:
      "Recomendaciones clave para prevenir manchas, envejecimiento prematuro y daño solar en Tarapacá.",
    readTime: "3 min lectura",
    treatmentQuery: "Evaluación de lunares y quistes",
    accentGradient: "linear-gradient(145deg, #2b3c28 0%, #c8a870 100%)",
    icon: "☀",
    sections: [
      {
        heading: "Radiación UV en el norte de Chile",
        text: "En Iquique y la Región de Tarapacá el índice UV alcanza niveles extremos gran parte del año, incluso en días nublados o en la costa.",
      },
      {
        heading: "Fotoprotección diaria real",
        text: "Usa protector solar FPS 50+ de amplio espectro cada mañana y reaplícalo cada 2 a 3 horas si estás al aire libre o frente a ventanas.",
      },
      {
        heading: "Cuándo consultar al dermatólogo",
        text: "Si notas manchas nuevas, melasma persistente o cambios de tamaño, color o bordes en lunares, agenda un control dermatoscópico oportuno.",
      },
    ],
  },
  {
    id: "acne-secuelas",
    category: "Tratamientos",
    title: "Acné: causas, tratamiento y cuidado de la piel",
    summary:
      "Conoce sus principales causas, opciones médicas y hábitos que ayudan a evitar marcas y cicatrices.",
    readTime: "4 min lectura",
    treatmentQuery: "Tratamiento del acné y secuelas",
    accentGradient: "linear-gradient(145deg, #243022 0%, #5b6d54 100%)",
    icon: "✧",
    sections: [
      {
        heading: "Más allá de la adolescencia",
        text: "El acné también afecta a adultos por factores hormonales, estrés o uso de cosméticos inadecuados para piel grasa o mixta.",
      },
      {
        heading: "Evita manipular lesiones",
        text: "Apretar granos profundiza la inflamación y deja hiperpigmentación postinflamatoria o cicatrices atróficas difíciles de tratar.",
      },
      {
        heading: "Protocolo médico personalizado",
        text: "Combinamos terapia tópica u oral indicada por especialista junto a tratamientos para atenuar secuelas una vez controlado el brote.",
      },
    ],
  },
  {
    id: "caida-cabello",
    category: "Cabello",
    title: "Caída del cabello: ¿cuándo consultar al dermatólogo?",
    summary:
      "Factores, diagnóstico médico y terapias capilares para fortalecer tu cabello y cuidar el folículo.",
    readTime: "4 min lectura",
    treatmentQuery: "Caída del cabello (Alopecia)",
    accentGradient: "linear-gradient(145deg, #1b261a 0%, #8b7346 100%)",
    icon: "✿",
    sections: [
      {
        heading: "Identificar la causa exacta",
        text: "La alopecia puede responder a causas androgenéticas, efluvio telógeno por estrés, déficit de hierro/vitaminas o alteraciones del cuero cabelludo.",
      },
      {
        heading: "Tratamientos médicos capilares",
        text: "Según evaluación clínica, se pueden indicar esquemas médicos, mesoterapia capilar o plasma rico en plaquetas (PRP) para estimular el folículo.",
      },
    ],
  },
  {
    id: "hollywood-botox",
    category: "Cuidado de la Piel",
    title: "Hollywood Peeling, Botox y Bioestimuladores",
    summary:
      "Guía práctica para elegir entre luminosidad inmediata, relajación de líneas y firmeza natural.",
    readTime: "3 min lectura",
    treatmentQuery: "Hollywood Peeling & Piel Solar",
    accentGradient: "linear-gradient(145deg, #32422f 0%, #dec38d 100%)",
    icon: "✨",
    sections: [
      {
        heading: "Cada tratamiento cumple un rol distinto",
        text: "El Hollywood Peeling mejora poros y luminosidad sin tiempo de baja; la toxina botulínica suaviza arrugas dinámicas; y los bioestimuladores mejoran calidad y firmeza.",
      },
      {
        heading: "Armonía facial médica (SOCHIMCE)",
        text: "En Clínica Sáez evaluamos tu anatomía facial y calidad cutánea antes de recomendar cualquier procedimiento para conservar tu expresión natural.",
      },
    ],
  },
  {
    id: "corporal-ozono",
    category: "Bienestar",
    title: "Evaluación corporal y Ozonoterapia médica",
    summary:
      "Cómo abordar grasa localizada, celulitis y recuperación celular con respaldo médico integral.",
    readTime: "3 min lectura",
    treatmentQuery: "Medicina Estética Corporal",
    accentGradient: "linear-gradient(145deg, #1f2b1e 0%, #6e7d65 100%)",
    icon: "◎",
    sections: [
      {
        heading: "Diagnóstico corporal previo",
        text: "Definir objetivos realistas permite elegir protocolos seguros para reafirmación, celulitis y reducción localizada.",
      },
      {
        heading: "Alianza con Vida Ozono",
        text: "Integramos ozonoterapia médica como apoyo al bienestar tisular y recuperación integral en consulta presencial en Edificio Galeno.",
      },
    ],
  },
  {
    id: "manchas-lunares",
    category: "Piel Solar",
    title: "Manchas, cicatrices y control preventivo de lunares",
    summary:
      "Diferencia entre hiperpigmentación benigna y lesiones que requieren dermatoscopía médica.",
    readTime: "3 min lectura",
    treatmentQuery: "Manchas, quemaduras y cicatrices",
    accentGradient: "linear-gradient(145deg, #293627 0%, #b39154 100%)",
    icon: "🔍",
    sections: [
      {
        heading: "Regla ABCDE en lunares",
        text: "Asimetría, Bordes irregulares, Color variado, Diámetro mayor a 6 mm o Evolución en el tiempo son señales para consultar pronto.",
      },
      {
        heading: "Despigmentación segura",
        text: "Antes de aplicar cremas aclarantes o peelings, un diagnóstico médico evita irritaciones y rebote pigmentario frente al sol de Iquique.",
      },
    ],
  },
];

export default function GuidesExplorer() {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [search, setSearch] = useState("");
  const [activeGuide, setActiveGuide] = useState<GuideArticle | null>(null);

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GUIDES.filter((g) => {
      const catMatch =
        selectedCategory === "Todas" || g.category === selectedCategory;
      const textMatch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, search]);

  return (
    <section className="guides-section">
      <div className="container">
        <div className="guides-explorer-bar reveal" data-effect="fade-up">
          <div className="guides-bar-title">
            <span className="guides-bar-accent" aria-hidden="true" />
            <h2>Explora nuestras guías</h2>
          </div>

          <div className="guides-filter-pills" role="group" aria-label="Filtrar guías">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="guides-search-wrap">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar una guía..."
              aria-label="Buscar una guía"
            />
          </div>
        </div>

        {filteredGuides.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem 1rem",
              color: "var(--text-muted)",
            }}
          >
            No encontramos guías con ese criterio. Prueba otra categoría o limpia la
            búsqueda.
          </div>
        ) : (
          <div className="guides-cards-grid reveal" data-effect="fade-up">
            {filteredGuides.map((guide) => (
              <article key={guide.id} className="guide-card">
                <div
                  className="guide-card-thumb"
                  style={{ background: guide.accentGradient }}
                  aria-hidden="true"
                >
                  <span className="guide-thumb-icon">{guide.icon}</span>
                  <small>{guide.readTime}</small>
                </div>

                <div className="guide-card-body">
                  <span className="guide-card-cat">{guide.category}</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.summary}</p>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setActiveGuide(guide)}
                  >
                    Leer guía →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {activeGuide && (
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
              width: "min(100%, 620px)",
              maxHeight: "90vh",
              overflowY: "auto",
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
                gap: "1rem",
                marginBottom: "0.75rem",
              }}
            >
              <span className="guide-card-cat">{activeGuide.category}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setActiveGuide(null)}
              >
                Cerrar ✕
              </button>
            </div>

            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "2rem",
                lineHeight: 1.15,
                marginBottom: "1rem",
              }}
            >
              {activeGuide.title}
            </h2>

            <div style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
              {activeGuide.sections.map((sec) => (
                <div
                  key={sec.heading}
                  style={{
                    background: "#ffffff",
                    padding: "1rem 1.15rem",
                    borderRadius: "14px",
                    border: "1px solid rgba(200,168,112,0.32)",
                  }}
                >
                  <strong style={{ display: "block", marginBottom: "0.35rem" }}>
                    {sec.heading}
                  </strong>
                  <p style={{ fontSize: "0.92rem", color: "#4a5648", lineHeight: 1.55 }}>
                    {sec.text}
                  </p>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link
                href={`/contacto?tratamiento=${encodeURIComponent(
                  activeGuide.treatmentQuery
                )}`}
                className="btn btn-primary"
              >
                Agendar evaluación relacionada →
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setActiveGuide(null)}
              >
                Seguir leyendo guías
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

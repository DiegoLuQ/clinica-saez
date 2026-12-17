import { prisma } from "./prisma";
import { ensureInitialData } from "./bootstrap";
import { getCurrentVisiblePromotion } from "./promotion";

export interface PriceOption {
  label: string;
  price: number;
}

export interface PublicService {
  id: number;
  name: string;
  slug: string;
  category: string;
  icon: string;
  description: string;
  price: number | null;
  priceOptions: PriceOption[];
  highlights: string[];
  imageUrl: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  isStandardConsult: boolean;
  showPrice: boolean;
}

function parsePriceOptions(value: unknown): PriceOption[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is { label: string; price: number } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as { label?: unknown }).label === "string" &&
        typeof (item as { price?: unknown }).price === "number"
    )
    .map((item) => ({ label: item.label.trim(), price: Math.round(item.price) }));
}

function parseHighlights(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim());
}

export const SERVICE_IMAGE_BY_SLUG: Record<string, string> = {
  "consulta-dermatologica-estandar": "/imgs/webp/serv-consulta-dermatologica.webp",
  "manchas-quemaduras-cicatrices": "/imgs/webp/serv-manchas-cicatrices.webp",
  "evaluacion-lunares-quistes": "/imgs/webp/serv-lunares-quistes.webp",
  "tratamiento-acne-secuelas": "/imgs/webp/serv-acne-secuelas.webp",
  "alergias-dermatitis-hongos": "/imgs/webp/serv-alergias-hongos.webp",
  "reseccion-verrugas-acrocordones": "/imgs/webp/serv-reseccion-verrugas.webp",
  "caida-del-cabello-alopecia": "/imgs/webp/serv-caida-cabello.webp",
  "hollywood-peeling-piel-solar": "/imgs/webp/serv-hollywood-peeling.webp",
  "toxina-botulinica-acido-hialuronico": "/imgs/webp/serv-toxina-botulinica.webp",
  "medicina-estetica-corporal": "/imgs/webp/serv-medicina-corporal.webp",
};

const FALLBACK_SERVICES: PublicService[] = (
  [
  {
    id: 1,
    name: "Consulta Dermatológica Estándar",
    slug: "consulta-dermatologica-estandar",
    category: "clinica",
    icon: "🩺",
    description:
      "Evaluación médica integral de piel, cabello y uñas con diagnóstico clínico personalizado por el Dr. Cristian Sáez.",
    price: 45000,
    isStandardConsult: true,
  },
  {
    id: 2,
    name: "Manchas, quemaduras y cicatrices",
    slug: "manchas-quemaduras-cicatrices",
    category: "clinica",
    icon: "✦",
    description:
      "Diagnóstico dermatológico y terapias despigmentantes y regenerativas para unificar el tono y mejorar la textura cutánea.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 3,
    name: "Evaluación de lunares y quistes",
    slug: "evaluacion-lunares-quistes",
    category: "clinica",
    icon: "🔍",
    description:
      "Control dermatoscópico preventivo de lunares, lesiones pigmentadas y diagnóstico oportuno de quistes en la piel.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 4,
    name: "Tratamiento del acné y secuelas",
    slug: "tratamiento-acne-secuelas",
    category: "clinica",
    icon: "✧",
    description:
      "Abordaje médico integral para acné activo en adolescentes y adultos, junto a protocolos para atenuar marcas y cicatrices.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 5,
    name: "Alergias, dermatitis y hongos",
    slug: "alergias-dermatitis-hongos",
    category: "clinica",
    icon: "❋",
    description:
      "Tratamiento específico para dermatitis, alergias cutáneas, herpes y micosis en piel, uñas y pies.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 6,
    name: "Resección de verrugas y acrocordones",
    slug: "reseccion-verrugas-acrocordones",
    category: "procedimientos",
    icon: "❖",
    description:
      "Procedimiento ambulatorio seguro, preciso y con enfoque estético para lograr una cicatrización limpia.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 7,
    name: "Caída del cabello (Alopecia)",
    slug: "caida-del-cabello-alopecia",
    category: "clinica",
    icon: "✿",
    description:
      "Estudio capilar médico junto a mesoterapia capilar, plasma rico en plaquetas (PRP) y esquemas médicos para fortalecer el folículo.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 8,
    name: "Hollywood Peeling & Piel Solar",
    slug: "hollywood-peeling-piel-solar",
    category: "estetica",
    icon: "✨",
    description:
      "Renovación facial luminosa ideal para pieles expuestas al sol de Iquique, poros dilatados, textura irregular y fotoenvejecimiento.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 9,
    name: "Toxina Botulínica & Ácido Hialurónico",
    slug: "toxina-botulinica-acido-hialuronico",
    category: "estetica",
    icon: "◈",
    description:
      "Armonización facial médica para suavizar líneas de expresión, hidratar en profundidad y bioestimular colágeno con resultados naturales.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 10,
    name: "Medicina Estética Corporal",
    slug: "medicina-estetica-corporal",
    category: "corporal",
    icon: "✺",
    description:
      "Evaluación corporal médica enfocada en reducción de grasa localizada, celulitis y reafirmación con protocolos personalizados.",
    price: null,
    isStandardConsult: false,
  },
  {
    id: 11,
    name: "Ozonoterapia (Alianza Vida Ozono)",
    slug: "ozonoterapia-vida-ozono",
    category: "corporal",
    icon: "◎",
    description:
      "Terapia médica complementaria orientada al bienestar celular, recuperación tisular y apoyo integral en tratamientos estéticos y de salud.",
    price: null,
    isStandardConsult: false,
  },
] as const
).map((item) => ({
  ...item,
  priceOptions: [],
  highlights: [],
  imageUrl: SERVICE_IMAGE_BY_SLUG[item.slug] ?? null,
  seoTitle: null,
  metaDescription: null,
  showPrice: true,
}));

export async function getPublicServices(): Promise<PublicService[]> {
  try {
    await ensureInitialData();
    const rows = await prisma.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        icon: true,
        description: true,
        price: true,
        priceOptions: true,
        highlights: true,
        imageUrl: true,
        seoTitle: true,
        metaDescription: true,
        isStandardConsult: true,
        showPrice: true,
      },
    });
    if (rows.length === 0) return FALLBACK_SERVICES;
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      category: row.category,
      icon: row.icon,
      description: row.description,
      price: row.price,
      priceOptions: parsePriceOptions(row.priceOptions),
      highlights: parseHighlights(row.highlights),
      imageUrl: row.imageUrl || SERVICE_IMAGE_BY_SLUG[row.slug] || null,
      seoTitle: row.seoTitle,
      metaDescription: row.metaDescription,
      isStandardConsult: row.isStandardConsult,
      showPrice: row.showPrice,
    }));
  } catch {
    return FALLBACK_SERVICES;
  }
}

export function getServiceImage(slug: string, imageUrl?: string | null): string | null {
  return imageUrl || SERVICE_IMAGE_BY_SLUG[slug] || null;
}

export interface PublicCategory {
  id: number;
  slug: string;
  name: string;
  sortOrder: number;
}

const FALLBACK_CATEGORIES: PublicCategory[] = [
  { id: 1, slug: "clinica", name: "Dermatología Clínica", sortOrder: 1 },
  { id: 2, slug: "estetica", name: "Estética Facial", sortOrder: 2 },
  { id: 3, slug: "corporal", name: "Corporal & Ozono", sortOrder: 3 },
  { id: 4, slug: "procedimientos", name: "Procedimientos Menores", sortOrder: 4 },
];

export async function getPublicCategories(): Promise<PublicCategory[]> {
  try {
    await ensureInitialData();
    const rows = await prisma.serviceCategory.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, slug: true, name: true, sortOrder: true },
    });
    return rows.length > 0 ? rows : FALLBACK_CATEGORIES;
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function getPublicServiceBySlug(
  slug: string
): Promise<PublicService | null> {
  const services = await getPublicServices();
  return services.find((s) => s.slug === slug) ?? null;
}

export async function getActiveHomePromotion() {
  const promo = await getCurrentVisiblePromotion();
  if (!promo) return null;

  return {
    id: promo.id,
    title: promo.title,
    description: promo.description,
    imageUrl: promo.imageUrl,
    whatsappMessage: promo.whatsappMessage,
    startDate: promo.startDate.toISOString(),
    endDate: promo.endDate.toISOString(),
  };
}

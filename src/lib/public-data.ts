import { prisma } from "./prisma";
import { ensureInitialData } from "./bootstrap";
import { getCurrentVisiblePromotion } from "./promotion";

export interface PriceOption {
  label: string;
  price: number;
}

export interface ProcedureStep {
  title: string;
  detail: string;
}

export interface ProcedureFaq {
  question: string;
  answer: string;
}

export interface ProcedureDetails {
  overview: string | null;
  audience: string | null;
  duration: string | null;
  sessions: string | null;
  aftercare: string[];
  steps: ProcedureStep[];
  faqs: ProcedureFaq[];
}

export interface PublicSpecialist {
  id: number;
  name: string;
  specialty: string;
  bio: string | null;
  email: string | null;
  whatsapp: string | null;
  imageUrl: string | null;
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
  imagePosition: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  procedureDetails: ProcedureDetails | null;
  specialistId: number | null;
  specialist: PublicSpecialist | null;
  isStandardConsult: boolean;
  isFeatured: boolean;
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

function parseProcedureDetails(value: unknown): ProcedureDetails | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const obj = value as Record<string, unknown>;
  const str = (k: string) =>
    typeof obj[k] === "string" && (obj[k] as string).trim().length > 0
      ? (obj[k] as string).trim()
      : null;
  const aftercare = Array.isArray(obj.aftercare)
    ? obj.aftercare
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .map((x) => x.trim())
    : [];
  const steps = Array.isArray(obj.steps)
    ? obj.steps
        .filter(
          (x): x is { title: string; detail: string } =>
            Boolean(x) &&
            typeof x === "object" &&
            typeof (x as { title?: unknown }).title === "string" &&
            typeof (x as { detail?: unknown }).detail === "string"
        )
        .map((x) => ({ title: x.title.trim(), detail: x.detail.trim() }))
    : [];
  const faqs = Array.isArray(obj.faqs)
    ? obj.faqs
        .filter(
          (x): x is { question: string; answer: string } =>
            Boolean(x) &&
            typeof x === "object" &&
            typeof (x as { question?: unknown }).question === "string" &&
            typeof (x as { answer?: unknown }).answer === "string"
        )
        .map((x) => ({ question: x.question.trim(), answer: x.answer.trim() }))
    : [];

  return {
    overview: str("overview"),
    audience: str("audience"),
    duration: str("duration"),
    sessions: str("sessions"),
    aftercare,
    steps,
    faqs,
  };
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
).map((item, index) => ({
  ...item,
  priceOptions: [],
  highlights: [],
  imageUrl: SERVICE_IMAGE_BY_SLUG[item.slug] ?? null,
  imagePosition: "50% 25%",
  seoTitle: null,
  metaDescription: null,
  procedureDetails: null,
  specialistId: null,
  specialist: null,
  isFeatured: index < 8,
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
        imagePosition: true,
        seoTitle: true,
        metaDescription: true,
        procedureDetails: true,
        specialistId: true,
        specialist: {
          select: {
            id: true,
            name: true,
            specialty: true,
            bio: true,
            email: true,
            whatsapp: true,
            imageUrl: true,
            active: true,
          },
        },
        isStandardConsult: true,
        isFeatured: true,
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
      imagePosition: row.imagePosition || "50% 25%",
      seoTitle: row.seoTitle,
      metaDescription: row.metaDescription,
      procedureDetails: parseProcedureDetails(row.procedureDetails),
      specialistId: row.specialistId,
      specialist:
        row.specialist && row.specialist.active
          ? {
              id: row.specialist.id,
              name: row.specialist.name,
              specialty: row.specialist.specialty,
              bio: row.specialist.bio,
              email: row.specialist.email,
              whatsapp: row.specialist.whatsapp,
              imageUrl: row.specialist.imageUrl,
            }
          : null,
      isStandardConsult: row.isStandardConsult,
      isFeatured: row.isFeatured,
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
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
}

const FALLBACK_CATEGORIES: PublicCategory[] = [
  {
    id: 1,
    slug: "clinica",
    name: "Dermatología Clínica",
    description: "Diagnóstico y tratamiento médico para piel, cabello y uñas.",
    imageUrl: null,
    sortOrder: 1,
  },
  {
    id: 2,
    slug: "estetica",
    name: "Estética Facial",
    description: "Rejuvenecimiento facial médico con resultados sutiles y naturales.",
    imageUrl: null,
    sortOrder: 2,
  },
  {
    id: 3,
    slug: "corporal",
    name: "Corporal & Ozono",
    description: "Tratamientos corporales y terapias de regeneración celular.",
    imageUrl: null,
    sortOrder: 3,
  },
  {
    id: 4,
    slug: "procedimientos",
    name: "Procedimientos Menores",
    description: "Procedimientos ambulatorios seguros y con enfoque estético.",
    imageUrl: null,
    sortOrder: 4,
  },
  {
    id: 5,
    slug: "ozonoterapia",
    name: "Ozonoterapia",
    description: "Terapias con ozono médico y PRP para dolor articular y regeneración.",
    imageUrl: null,
    sortOrder: 5,
  },
  {
    id: 6,
    slug: "sueroterapia",
    name: "Sueroterapia",
    description: "Sueros endovenosos personalizados para inmunidad, energía y bienestar.",
    imageUrl: null,
    sortOrder: 6,
  },
  {
    id: 7,
    slug: "post-operatorio-corporales",
    name: "Post Operatorio & Corporales",
    description: "Recuperación post quirúrgica médica y contorno corporal no invasivo.",
    imageUrl: null,
    sortOrder: 7,
  },
  {
    id: 8,
    slug: "procedimientos-faciales",
    name: "Procedimientos Faciales",
    description: "Armonización facial, bioestimuladores, toxina botulínica y peelings.",
    imageUrl: null,
    sortOrder: 8,
  },
];

export async function getPublicCategories(): Promise<PublicCategory[]> {
  try {
    await ensureInitialData();
    const rows = await prisma.serviceCategory.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        imageUrl: true,
        sortOrder: true,
      },
    });
    return rows.length > 0 ? rows : FALLBACK_CATEGORIES;
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function getFeaturedServices(): Promise<PublicService[]> {
  const all = await getPublicServices();
  const featured = all.filter((s) => s.isFeatured).slice(0, 8);
  return featured.length > 0 ? featured : all.slice(0, 8);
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

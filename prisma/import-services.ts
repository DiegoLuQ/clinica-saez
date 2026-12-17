import fs from "node:fs";
import path from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";
import { serviceBaseSchema } from "../src/lib/service-validation";

const prisma = new PrismaClient();

const FLYER_CATEGORIES = [
  { slug: "ozonoterapia", name: "Ozonoterapia", sortOrder: 5 },
  { slug: "sueroterapia", name: "Sueroterapia", sortOrder: 6 },
  {
    slug: "post-operatorio-corporales",
    name: "Post Operatorio & Corporales",
    sortOrder: 7,
  },
  {
    slug: "procedimientos-faciales",
    name: "Procedimientos Faciales",
    sortOrder: 8,
  },
];

async function main() {
  for (const cat of FLYER_CATEGORIES) {
    await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder, active: true },
      create: { ...cat, active: true },
    });
  }

  const filePath = path.join(process.cwd(), "prisma", "services-data.json");
  const raw = fs.readFileSync(filePath, "utf8");
  const items = JSON.parse(raw) as Array<Record<string, unknown>>;

  let imported = 0;
  for (const item of items) {
    const slug = String(item.slug || "").trim();
    if (!slug) {
      throw new Error(`Servicio sin slug: ${JSON.stringify(item)}`);
    }

    const parsed = serviceBaseSchema.parse(item);
    await prisma.service.upsert({
      where: { slug },
      update: {
        name: parsed.name,
        category: parsed.category,
        icon: parsed.icon,
        description: parsed.description,
        price: parsed.price ?? null,
        priceOptions:
          parsed.priceOptions && parsed.priceOptions.length > 0
            ? parsed.priceOptions
            : Prisma.DbNull,
        highlights:
          parsed.highlights && parsed.highlights.length > 0
            ? parsed.highlights
            : Prisma.DbNull,
        imageUrl: parsed.imageUrl ?? null,
        seoTitle: parsed.seoTitle ?? null,
        metaDescription: parsed.metaDescription ?? null,
        isStandardConsult: parsed.isStandardConsult ?? false,
        active: parsed.active ?? true,
        sortOrder: parsed.sortOrder ?? 99,
      },
      create: {
        name: parsed.name,
        slug,
        category: parsed.category,
        icon: parsed.icon,
        description: parsed.description,
        price: parsed.price ?? null,
        priceOptions:
          parsed.priceOptions && parsed.priceOptions.length > 0
            ? parsed.priceOptions
            : Prisma.DbNull,
        highlights:
          parsed.highlights && parsed.highlights.length > 0
            ? parsed.highlights
            : Prisma.DbNull,
        imageUrl: parsed.imageUrl ?? null,
        seoTitle: parsed.seoTitle ?? null,
        metaDescription: parsed.metaDescription ?? null,
        isStandardConsult: parsed.isStandardConsult ?? false,
        active: parsed.active ?? true,
        sortOrder: parsed.sortOrder ?? 99,
      },
    });
    imported += 1;
  }

  console.log(
    `✔ ${FLYER_CATEGORIES.length} categorías y ${imported} servicios importados/actualizados correctamente.`
  );
}

main()
  .catch((err) => {
    console.error("Error importando servicios:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

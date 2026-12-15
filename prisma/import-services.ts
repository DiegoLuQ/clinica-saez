import fs from "node:fs";
import path from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";
import { serviceBaseSchema } from "../src/lib/service-validation";

const prisma = new PrismaClient();

async function main() {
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

  console.log(`✔ ${imported} servicios importados/actualizados correctamente.`);
}

main()
  .catch((err) => {
    console.error("Error importando servicios:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { ensureInitialData } from "@/lib/bootstrap";
import { SERVICE_IMAGE_BY_SLUG } from "@/lib/public-data";
import { serviceBaseSchema } from "@/lib/service-validation";

function toSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    Date.now().toString(36).slice(-4)
  );
}

export async function GET(req: Request) {
  try {
    await ensureInitialData();
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get("all") === "1";

    if (includeAll) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: "No autorizado." }, { status: 401 });
      }
    }

    const services = await prisma.service.findMany({
      where: includeAll ? undefined : { active: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        specialist: { select: { id: true, name: true, specialty: true } },
      },
    });

    const enriched = services.map((s) => {
      const effectiveImageUrl = s.imageUrl || SERVICE_IMAGE_BY_SLUG[s.slug] || null;
      return {
        ...s,
        hasImage: Boolean(effectiveImageUrl),
        effectiveImageUrl,
      };
    });

    return NextResponse.json({ services: enriched });
  } catch (error) {
    console.error("Error en GET /api/services:", error);
    return NextResponse.json(
      { error: "No fue posible obtener los servicios." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = serviceBaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.isFeatured) {
      const featuredCount = await prisma.service.count({
        where: { isFeatured: true },
      });
      if (featuredCount >= 8) {
        return NextResponse.json(
          { error: "Solo puedes tener hasta 8 tratamientos destacados en el Home." },
          { status: 400 }
        );
      }
    }

    const service = await prisma.service.create({
      data: {
        name: data.name,
        slug: toSlug(data.name),
        category: data.category,
        icon: data.icon,
        description: data.description,
        price: data.price ?? null,
        priceOptions:
          data.priceOptions && data.priceOptions.length > 0
            ? data.priceOptions
            : Prisma.DbNull,
        highlights:
          data.highlights && data.highlights.length > 0
            ? data.highlights
            : Prisma.DbNull,
        imageUrl: data.imageUrl ?? null,
        imagePosition: data.imagePosition ?? "50% 25%",
        seoTitle: data.seoTitle ?? null,
        metaDescription: data.metaDescription ?? null,
        procedureDetails: data.procedureDetails ?? Prisma.DbNull,
        specialistId: data.specialistId ?? null,
        isStandardConsult: data.isStandardConsult ?? false,
        isFeatured: data.isFeatured ?? false,
        showPrice: data.showPrice ?? true,
        active: data.active ?? true,
        sortOrder: data.sortOrder ?? 99,
      },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/services:", error);
    return NextResponse.json(
      { error: "No fue posible crear el servicio." },
      { status: 500 }
    );
  }
}

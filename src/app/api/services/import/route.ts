import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { serviceImportSchema } from "@/lib/service-validation";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = serviceImportSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: `${first?.path.join(".") || "JSON"}: ${first?.message || "Formato inválido."}`,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isUpdate = typeof data.id === "number" && data.id > 0;

    if (data.isFeatured) {
      const featuredCount = await prisma.service.count({
        where: {
          isFeatured: true,
          ...(isUpdate ? { id: { not: data.id } } : {}),
        },
      });
      if (featuredCount >= 8) {
        return NextResponse.json(
          { error: "Solo puedes tener hasta 8 tratamientos destacados en el Home." },
          { status: 400 }
        );
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      if (isUpdate) {
        const existing = await tx.service.findUnique({
          where: { id: data.id },
        });
        if (!existing) {
          return { error: "No existe un servicio con ese ID.", status: 404 as const };
        }

        const nextSlug = data.slug ? slugify(data.slug) : existing.slug;
        if (nextSlug !== existing.slug) {
          const conflict = await tx.service.findUnique({
            where: { slug: nextSlug },
          });
          if (conflict && conflict.id !== existing.id) {
            return {
              error: `El slug "${nextSlug}" ya está en uso por otro servicio.`,
              status: 409 as const,
            };
          }
        }

        const service = await tx.service.update({
          where: { id: existing.id },
          data: {
            name: data.name,
            slug: nextSlug,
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
            seoTitle: data.seoTitle ?? null,
            metaDescription: data.metaDescription ?? null,
            procedureDetails: data.procedureDetails ?? Prisma.DbNull,
            ...(data.specialistId !== undefined
              ? {
                  specialist:
                    data.specialistId === null
                      ? { disconnect: true }
                      : { connect: { id: data.specialistId } },
                }
              : {}),
            ...(data.isStandardConsult !== undefined
              ? { isStandardConsult: data.isStandardConsult }
              : {}),
            ...(data.isFeatured !== undefined
              ? { isFeatured: data.isFeatured }
              : {}),
            ...(data.showPrice !== undefined ? { showPrice: data.showPrice } : {}),
            ...(data.active !== undefined ? { active: data.active } : {}),
            ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
          },
        });
        return { service, mode: "updated" as const, status: 200 as const };
      }

      const baseSlug = slugify(data.slug || data.name) || `servicio-${Date.now()}`;
      const existingSlug = await tx.service.findUnique({
        where: { slug: baseSlug },
      });
      if (existingSlug) {
        return {
          error: `Ya existe un servicio con el slug "${baseSlug}".`,
          status: 409 as const,
        };
      }

      const service = await tx.service.create({
        data: {
          name: data.name,
          slug: baseSlug,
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
      return { service, mode: "created" as const, status: 201 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(
      { service: result.service, mode: result.mode },
      { status: result.status }
    );
  } catch (error) {
    console.error("Error en POST /api/services/import:", error);
    return NextResponse.json(
      { error: "No fue posible importar el JSON del servicio." },
      { status: 500 }
    );
  }
}

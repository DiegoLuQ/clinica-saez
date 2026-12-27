import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { ensureInitialData } from "@/lib/bootstrap";

const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(50).optional(),
  description: z.string().trim().max(600).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
});

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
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

    const categories = await prisma.serviceCategory.findMany({
      where: includeAll ? undefined : { active: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Error en GET /api/categories:", error);
    return NextResponse.json(
      { error: "No fue posible obtener las categorías." },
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
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const slug = parsed.data.slug ? toSlug(parsed.data.slug) : toSlug(parsed.data.name);
    if (!slug) {
      return NextResponse.json({ error: "Slug inválido." }, { status: 400 });
    }

    const existing = await prisma.serviceCategory.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una categoría con ese identificador." },
        { status: 409 }
      );
    }

    const category = await prisma.serviceCategory.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description?.trim() || null,
        imageUrl: parsed.data.imageUrl?.trim() || null,
        sortOrder: parsed.data.sortOrder ?? 99,
        active: parsed.data.active ?? true,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/categories:", error);
    return NextResponse.json(
      { error: "No fue posible crear la categoría." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { ensureInitialData } from "@/lib/bootstrap";

const createServiceSchema = z.object({
  name: z.string().trim().min(2).max(180),
  category: z.enum(["clinica", "estetica", "corporal", "procedimientos"]),
  icon: z.string().trim().min(1).max(16).default("✦"),
  description: z.string().trim().min(5).max(1000),
  price: z.number().int().min(0).nullable().optional(),
  isStandardConsult: z.boolean().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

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
    });

    return NextResponse.json({ services });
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
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const service = await prisma.service.create({
      data: {
        name: data.name,
        slug: toSlug(data.name),
        category: data.category,
        icon: data.icon,
        description: data.description,
        price: data.price ?? null,
        isStandardConsult: data.isStandardConsult ?? false,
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

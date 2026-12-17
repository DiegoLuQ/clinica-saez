import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { ensureInitialData } from "@/lib/bootstrap";

const optStr = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

const createSpecialistSchema = z.object({
  name: z.string().trim().min(2).max(150),
  specialty: z.string().trim().min(2).max(150),
  bio: optStr(2000),
  email: z
    .string()
    .trim()
    .email("Correo inválido")
    .max(180)
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
  whatsapp: optStr(40),
  imageUrl: optStr(500),
  sortOrder: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
});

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

    const specialists = await prisma.specialist.findMany({
      where: includeAll ? undefined : { active: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });

    return NextResponse.json({ specialists });
  } catch (error) {
    console.error("Error en GET /api/specialists:", error);
    return NextResponse.json(
      { error: "No fue posible obtener los especialistas." },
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
    const parsed = createSpecialistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const specialist = await prisma.specialist.create({
      data: {
        name: d.name,
        specialty: d.specialty,
        bio: d.bio ?? null,
        email: d.email ?? null,
        whatsapp: d.whatsapp ?? null,
        imageUrl: d.imageUrl ?? null,
        sortOrder: d.sortOrder ?? 99,
        active: d.active ?? true,
      },
    });

    return NextResponse.json({ specialist }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/specialists:", error);
    return NextResponse.json(
      { error: "No fue posible crear el especialista." },
      { status: 500 }
    );
  }
}

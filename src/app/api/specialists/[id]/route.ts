import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const optStr = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

const updateSpecialistSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  specialty: z.string().trim().min(2).max(150).optional(),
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

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = updateSpecialistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const specialist = await prisma.specialist.update({
      where: { id: numericId },
      data: parsed.data,
    });

    return NextResponse.json({ specialist });
  } catch (error) {
    console.error("Error en PUT /api/specialists/[id]:", error);
    return NextResponse.json(
      { error: "No fue posible actualizar el especialista." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  try {
    await prisma.specialist.delete({ where: { id: numericId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error en DELETE /api/specialists/[id]:", error);
    return NextResponse.json(
      { error: "No fue posible eliminar el especialista." },
      { status: 500 }
    );
  }
}

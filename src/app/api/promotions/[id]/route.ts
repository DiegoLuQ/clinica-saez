import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { parseDateInputUtc } from "@/lib/promotion";

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha inválido (YYYY-MM-DD)");

const updatePromotionSchema = z.object({
  title: z.string().trim().min(2).max(180).optional(),
  description: z.string().trim().min(5).max(400).optional(),
  imageUrl: z.string().trim().min(1).max(500).optional(),
  whatsappMessage: z.string().trim().min(2).max(300).optional(),
  startDate: dateStringSchema.optional(),
  endDate: dateStringSchema.optional(),
  isActive: z.boolean().optional(),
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
    const parsed = updatePromotionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const existing = await prisma.promotion.findUnique({
      where: { id: numericId },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Promoción no encontrada." },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const start = data.startDate
      ? parseDateInputUtc(data.startDate)
      : existing.startDate;
    const end = data.endDate ? parseDateInputUtc(data.endDate) : existing.endDate;

    if (end <= start) {
      return NextResponse.json(
        { error: "La fecha de término debe ser posterior a la fecha de inicio." },
        { status: 400 }
      );
    }

    const promotion = await prisma.$transaction(async (tx) => {
      if (data.isActive === true) {
        await tx.promotion.updateMany({
          where: { id: { not: numericId } },
          data: { isActive: false },
        });
      }

      return tx.promotion.update({
        where: { id: numericId },
        data: {
          title: data.title,
          description: data.description,
          imageUrl: data.imageUrl,
          whatsappMessage: data.whatsappMessage,
          startDate: start,
          endDate: end,
          isActive: data.isActive,
        },
      });
    });

    return NextResponse.json({ promotion });
  } catch (error) {
    console.error("Error en PUT /api/promotions/[id]:", error);
    return NextResponse.json(
      { error: "No fue posible actualizar la promoción." },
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
    await prisma.promotion.delete({ where: { id: numericId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error en DELETE /api/promotions/[id]:", error);
    return NextResponse.json(
      { error: "No fue posible eliminar la promoción." },
      { status: 500 }
    );
  }
}

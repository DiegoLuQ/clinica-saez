import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const updateServiceSchema = z.object({
  name: z.string().trim().min(2).max(180).optional(),
  category: z.enum(["clinica", "estetica", "corporal", "procedimientos"]).optional(),
  icon: z.string().trim().min(1).max(16).optional(),
  description: z.string().trim().min(5).max(1000).optional(),
  price: z.number().int().min(0).nullable().optional(),
  isStandardConsult: z.boolean().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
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
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const service = await prisma.service.update({
      where: { id: numericId },
      data: parsed.data,
    });

    return NextResponse.json({ service });
  } catch (error) {
    console.error("Error en PUT /api/services/[id]:", error);
    return NextResponse.json(
      { error: "No fue posible actualizar el servicio." },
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
    await prisma.service.delete({ where: { id: numericId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error en DELETE /api/services/[id]:", error);
    return NextResponse.json(
      { error: "No fue posible eliminar el servicio." },
      { status: 500 }
    );
  }
}

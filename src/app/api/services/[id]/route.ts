import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { updateServiceSchema } from "@/lib/service-validation";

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

    const { priceOptions, highlights, procedureDetails, specialistId, ...rest } = parsed.data;

    if (rest.isFeatured) {
      const featuredCount = await prisma.service.count({
        where: { isFeatured: true, id: { not: numericId } },
      });
      if (featuredCount >= 8) {
        return NextResponse.json(
          { error: "Solo puedes tener hasta 8 tratamientos destacados en el Home." },
          { status: 400 }
        );
      }
    }

    const updateData: Prisma.ServiceUpdateInput = {
      ...rest,
      ...(priceOptions !== undefined
        ? {
            priceOptions:
              priceOptions && priceOptions.length > 0
                ? priceOptions
                : Prisma.DbNull,
          }
        : {}),
      ...(highlights !== undefined
        ? {
            highlights:
              highlights && highlights.length > 0 ? highlights : Prisma.DbNull,
          }
        : {}),
      ...(procedureDetails !== undefined
        ? {
            procedureDetails: procedureDetails ?? Prisma.DbNull,
          }
        : {}),
      ...(specialistId !== undefined
        ? {
            specialist:
              specialistId === null
                ? { disconnect: true }
                : { connect: { id: specialistId } },
          }
        : {}),
    };

    const service = await prisma.service.update({
      where: { id: numericId },
      data: updateData,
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

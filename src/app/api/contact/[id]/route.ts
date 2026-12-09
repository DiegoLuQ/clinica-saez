import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const statusSchema = z.object({
  status: z.enum(["pendiente", "confirmada", "cancelada"]),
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
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
    }

    const nextStatus = parsed.data.status;

    const updated = await prisma.$transaction(async (tx) => {
      const current = await tx.contactSubmission.findUnique({
        where: { id: numericId },
      });
      if (!current) {
        throw new Error("NOT_FOUND");
      }

      if (
        nextStatus === "confirmada" &&
        current.appointmentDate &&
        current.appointmentTime
      ) {
        const conflict = await tx.contactSubmission.findFirst({
          where: {
            id: { not: numericId },
            appointmentDate: current.appointmentDate,
            appointmentTime: current.appointmentTime,
            status: "confirmada",
          },
        });
        if (conflict) {
          throw new Error("CONFLICT");
        }
      }

      return tx.contactSubmission.update({
        where: { id: numericId },
        data: { status: nextStatus },
      });
    });

    return NextResponse.json({ submission: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Reserva no encontrada." },
        { status: 404 }
      );
    }
    if (error instanceof Error && error.message === "CONFLICT") {
      return NextResponse.json(
        {
          error:
            "Ya existe otra reserva confirmada para ese mismo día y hora.",
        },
        { status: 409 }
      );
    }
    console.error("Error en PUT /api/contact/[id]:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar la reserva." },
      { status: 500 }
    );
  }
}

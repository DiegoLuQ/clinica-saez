import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getScheduleConfig } from "@/lib/schedule";

const hhmmRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const updateScheduleSchema = z.object({
  slotMinutes: z.union([
    z.literal(15),
    z.literal(30),
    z.literal(45),
    z.literal(60),
  ]),
  startTime: z.string().regex(hhmmRegex, "Hora inicio inválida (HH:MM)"),
  endTime: z.string().regex(hhmmRegex, "Hora término inválida (HH:MM)"),
  hasLunchBreak: z.boolean(),
  lunchStart: z.string().regex(hhmmRegex, "Hora inicio almuerzo inválida"),
  lunchEnd: z.string().regex(hhmmRegex, "Hora término almuerzo inválida"),
  allowSaturday: z.boolean(),
  saturdayStart: z.string().regex(hhmmRegex, "Hora inicio sábado inválida"),
  saturdayEnd: z.string().regex(hhmmRegex, "Hora término sábado inválida"),
});

export async function GET() {
  try {
    const config = await getScheduleConfig();
    return NextResponse.json({ config });
  } catch (error) {
    console.error("Error en GET /api/schedule:", error);
    return NextResponse.json(
      { error: "No fue posible cargar la configuración de agenda." },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateScheduleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.endTime <= d.startTime) {
      return NextResponse.json(
        { error: "La hora de término debe ser mayor a la hora de inicio." },
        { status: 400 }
      );
    }
    if (d.hasLunchBreak && d.lunchEnd <= d.lunchStart) {
      return NextResponse.json(
        { error: "La hora de término del almuerzo debe ser mayor al inicio." },
        { status: 400 }
      );
    }
    if (d.allowSaturday && d.saturdayEnd <= d.saturdayStart) {
      return NextResponse.json(
        { error: "El horario de término del sábado debe ser mayor al de inicio." },
        { status: 400 }
      );
    }

    const config = await prisma.scheduleConfig.upsert({
      where: { id: 1 },
      update: d,
      create: { id: 1, ...d },
    });

    return NextResponse.json({ config });
  } catch (error) {
    console.error("Error en PUT /api/schedule:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la configuración de agenda." },
      { status: 500 }
    );
  }
}

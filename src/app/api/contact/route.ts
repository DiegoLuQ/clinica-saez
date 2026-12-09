import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { sendContactEmails } from "@/lib/mail";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getAvailabilityForDate } from "@/lib/schedule";

const contactSchema = z.object({
  patientName: z.string().trim().min(2, "Ingresa tu nombre").max(150),
  patientEmail: z.string().trim().email("Ingresa un correo válido").max(180),
  patientPhone: z.string().trim().min(6, "Ingresa tu teléfono").max(50),
  serviceId: z.number().int().positive("Selecciona un servicio"),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha válida"),
  appointmentTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Selecciona una hora válida"),
  notes: z.string().trim().max(1200).optional(),
});

function generateReservationCode(): string {
  const token = randomBytes(3).toString("hex").toUpperCase();
  return `CS-${token}`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const submissions = await prisma.contactSubmission.findMany({
      orderBy: { createdAt: "desc" },
      take: 250,
    });
    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("Error en GET /api/contact:", error);
    return NextResponse.json(
      { error: "No se pudieron obtener los registros." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  if (!checkRateLimit(`contact:${ip}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Has enviado demasiadas solicitudes. Intenta en unos minutos." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Revisa los campos del formulario." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const service = await prisma.service.findUnique({
      where: { id: data.serviceId },
    });

    if (!service || !service.active) {
      return NextResponse.json(
        { error: "El servicio seleccionado no está disponible." },
        { status: 400 }
      );
    }

    const availability = await getAvailabilityForDate(data.appointmentDate);
    if (availability.closed) {
      return NextResponse.json(
        { error: availability.reason || "Día sin atención." },
        { status: 400 }
      );
    }

    const chosenSlot = availability.slots.find(
      (s) => s.time === data.appointmentTime
    );
    if (!chosenSlot || !chosenSlot.available) {
      return NextResponse.json(
        { error: "La hora seleccionada ya está ocupada o no disponible." },
        { status: 409 }
      );
    }

    const reservationCode = generateReservationCode();

    const submission = await prisma.contactSubmission.create({
      data: {
        reservationCode,
        patientName: data.patientName,
        patientEmail: data.patientEmail,
        patientPhone: data.patientPhone,
        serviceId: service.id,
        serviceName: service.name,
        quotedPrice: service.price,
        appointmentDate: data.appointmentDate,
        appointmentTime: data.appointmentTime,
        notes: data.notes || null,
        status: "pendiente",
      },
    });

    let emailResult: { sent: boolean; reason?: string } = { sent: false };
    try {
      emailResult = await sendContactEmails({
        reservationCode: submission.reservationCode || `CS-${submission.id}`,
        patientName: submission.patientName,
        patientEmail: submission.patientEmail,
        patientPhone: submission.patientPhone,
        serviceName: submission.serviceName,
        quotedPrice: submission.quotedPrice,
        appointmentDate: submission.appointmentDate,
        appointmentTime: submission.appointmentTime,
        notes: submission.notes,
      });
    } catch (mailError) {
      console.error("Error enviando correos:", mailError);
    }

    return NextResponse.json(
      {
        ok: true,
        emailSent: emailResult.sent,
        submissionId: submission.id,
        reservationCode: submission.reservationCode,
        serviceName: submission.serviceName,
        appointmentDate: submission.appointmentDate,
        appointmentTime: submission.appointmentTime,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/contact:", error);
    return NextResponse.json(
      { error: "No fue posible registrar tu solicitud." },
      { status: 500 }
    );
  }
}

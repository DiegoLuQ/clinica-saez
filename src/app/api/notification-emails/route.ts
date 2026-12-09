import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { ensureInitialData } from "@/lib/bootstrap";

const createEmailSchema = z.object({
  email: z.string().trim().email("Ingresa un correo válido").max(180),
  label: z.string().trim().max(100).optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    await ensureInitialData();
    const emails = await prisma.notificationEmail.findMany({
      orderBy: { id: "asc" },
    });
    return NextResponse.json({ emails });
  } catch (error) {
    console.error("Error en GET /api/notification-emails:", error);
    return NextResponse.json(
      { error: "No fue posible obtener los correos." },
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
    const parsed = createEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Correo inválido." },
        { status: 400 }
      );
    }

    const emailNormalized = parsed.data.email.toLowerCase();
    const created = await prisma.notificationEmail.create({
      data: {
        email: emailNormalized,
        label: parsed.data.label || null,
        active: true,
      },
    });

    return NextResponse.json({ email: created }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/notification-emails:", error);
    return NextResponse.json(
      { error: "No se pudo agregar el correo (puede que ya exista)." },
      { status: 400 }
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getCurrentVisiblePromotion, parseDateInputUtc } from "@/lib/promotion";

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha inválido (YYYY-MM-DD)");

const promotionSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().min(5).max(400),
  imageUrl: z.string().trim().min(1).max(500),
  whatsappMessage: z.string().trim().min(2).max(300),
  startDate: dateStringSchema,
  endDate: dateStringSchema,
  isActive: z.boolean().default(false),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get("all") === "1";

    if (includeAll) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: "No autorizado." }, { status: 401 });
      }
      const promotions = await prisma.promotion.findMany({
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ promotions });
    }

    const promotion = await getCurrentVisiblePromotion();
    return NextResponse.json({ promotion });
  } catch (error) {
    console.error("Error en GET /api/promotions:", error);
    return NextResponse.json(
      { error: "No fue posible obtener las promociones." },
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
    const parsed = promotionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const start = parseDateInputUtc(data.startDate);
    const end = parseDateInputUtc(data.endDate);

    if (end <= start) {
      return NextResponse.json(
        { error: "La fecha de término debe ser posterior a la fecha de inicio." },
        { status: 400 }
      );
    }

    const promotion = await prisma.$transaction(async (tx) => {
      if (data.isActive) {
        await tx.promotion.updateMany({ data: { isActive: false } });
      }
      return tx.promotion.create({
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

    return NextResponse.json({ promotion }, { status: 201 });
  } catch (error) {
    console.error("Error en POST /api/promotions:", error);
    return NextResponse.json(
      { error: "No fue posible crear la promoción." },
      { status: 500 }
    );
  }
}

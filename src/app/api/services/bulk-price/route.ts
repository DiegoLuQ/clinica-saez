import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const bulkPriceSchema = z.object({
  showPrice: z.boolean(),
});

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = bulkPriceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
    }

    const result = await prisma.service.updateMany({
      data: { showPrice: parsed.data.showPrice },
    });

    return NextResponse.json({ ok: true, updatedCount: result.count });
  } catch (error) {
    console.error("Error en PUT /api/services/bulk-price:", error);
    return NextResponse.json(
      { error: "No fue posible actualizar la visibilidad de precios." },
      { status: 500 }
    );
  }
}

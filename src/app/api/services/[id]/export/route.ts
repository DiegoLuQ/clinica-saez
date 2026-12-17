import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(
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
    const service = await prisma.service.findUnique({
      where: { id: numericId },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Servicio no encontrado." },
        { status: 404 }
      );
    }

    const payload = {
      _instrucciones:
        "Mantén el campo 'id' intacto para actualizar este servicio (omite 'id' solo si quieres crear uno nuevo). Si no usas steps, aftercare o faqs, déjalos como [].",
      _limites: {
        name_y_slug: "2 a 180 caracteres (slug es opcional)",
        category: "2 a 50 caracteres (slug de una categoría existente)",
        icon: "1 a 16 caracteres",
        description: "5 a 2000 caracteres",
        price: "número entero >= 0 o null",
        priceOptions: "máximo 12 opciones (label 1-80 caracteres, price entero >= 0)",
        highlights: "máximo 20 puntos (1-240 caracteres c/u)",
        imageUrl: "máximo 500 caracteres o null",
        specialistId: "ID numérico del especialista asignado o null",
        seoTitle: "máximo 180 caracteres o null",
        metaDescription: "máximo 320 caracteres o null",
        procedureDetails: {
          overview: "máx. 2000 caracteres",
          audience: "máx. 1000 caracteres",
          duration_y_sessions: "máx. 160 caracteres c/u",
          steps: "máximo 10 pasos (title 1-120, detail 1-500)",
          aftercare: "máximo 12 indicaciones (1-300 caracteres c/u)",
          faqs: "máximo 10 preguntas (question 2-240, answer 2-800)",
        },
      },
      id: service.id,
      name: service.name,
      slug: service.slug,
      category: service.category,
      icon: service.icon,
      description: service.description,
      price: service.price,
      priceOptions: service.priceOptions ?? [],
      highlights: service.highlights ?? [],
      imageUrl: service.imageUrl,
      specialistId: service.specialistId ?? null,
      seoTitle: service.seoTitle,
      metaDescription: service.metaDescription,
      procedureDetails: service.procedureDetails ?? {
        overview: "",
        audience: "",
        duration: "",
        sessions: "",
        steps: [],
        aftercare: [],
        faqs: [],
      },
      showPrice: service.showPrice,
      isFeatured: service.isFeatured,
      active: service.active,
      sortOrder: service.sortOrder,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("Error en GET /api/services/[id]/export:", error);
    return NextResponse.json(
      { error: "No fue posible exportar el servicio." },
      { status: 500 }
    );
  }
}

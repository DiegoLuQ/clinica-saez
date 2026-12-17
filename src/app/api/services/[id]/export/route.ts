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
        "Mantén el campo 'id' intacto para actualizar este servicio. Puedes enriquecer 'procedureDetails' (overview, audience, duration, sessions, steps[], aftercare[], faqs[]), 'highlights' y 'priceOptions'.",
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
      seoTitle: service.seoTitle,
      metaDescription: service.metaDescription,
      procedureDetails: service.procedureDetails ?? {
        overview: "",
        audience: "",
        duration: "",
        sessions: "",
        steps: [{ title: "", detail: "" }],
        aftercare: [""],
        faqs: [{ question: "", answer: "" }],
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

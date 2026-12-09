import { NextResponse } from "next/server";
import { getAvailabilityForDate } from "@/lib/schedule";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || "";

  if (!DATE_RE.test(date)) {
    return NextResponse.json(
      { error: "Parámetro date inválido (YYYY-MM-DD)." },
      { status: 400 }
    );
  }

  try {
    const availability = await getAvailabilityForDate(date);
    return NextResponse.json(availability);
  } catch (error) {
    console.error("Error en GET /api/schedule/availability:", error);
    return NextResponse.json(
      { error: "No fue posible consultar disponibilidad." },
      { status: 500 }
    );
  }
}

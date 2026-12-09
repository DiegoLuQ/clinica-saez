import { prisma } from "./prisma";

export function getChileTodayDateString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getChileTodayUtcMidnight(): Date {
  const dateStr = getChileTodayDateString();
  return new Date(`${dateStr}T00:00:00.000Z`);
}

export function parseDateInputUtc(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

export async function getCurrentVisiblePromotion() {
  try {
    const today = getChileTodayUtcMidnight();

    // Regla: visible si isActive = true, startDate <= hoy y hoy < endDate (desaparece a las 00:00 del día de término)
    const promo = await prisma.promotion.findFirst({
      where: {
        isActive: true,
        startDate: { lte: today },
        endDate: { gt: today },
      },
      orderBy: { updatedAt: "desc" },
    });

    return promo;
  } catch {
    return null;
  }
}

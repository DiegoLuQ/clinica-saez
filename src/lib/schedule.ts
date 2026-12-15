import { prisma } from "./prisma";
import { ensureInitialData } from "./bootstrap";
import { getChileTodayDateString } from "./promotion";

export const ALLOWED_INTERVALS = [15, 30, 45, 60] as const;

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getChileCurrentMinutes(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Santiago",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

export async function getScheduleConfig() {
  try {
    await ensureInitialData();
    const cfg = await prisma.scheduleConfig.findUnique({ where: { id: 1 } });
    if (cfg) return cfg;
  } catch (error) {
    console.error("getScheduleConfig fallback error:", error);
  }
  return {
    id: 1,
    slotMinutes: 30,
    startTime: "09:00",
    endTime: "19:00",
    hasLunchBreak: false,
    lunchStart: "13:00",
    lunchEnd: "14:00",
    allowSaturday: true,
    saturdayStart: "09:00",
    saturdayEnd: "14:00",
  };
}

export async function getAvailabilityForDate(dateStr: string) {
  const config = await getScheduleConfig();
  const todayStr = getChileTodayDateString();

  if (dateStr < todayStr) {
    return {
      closed: true,
      reason: "Selecciona una fecha desde hoy en adelante.",
      slotMinutes: config.slotMinutes,
      slots: [] as { time: string; available: boolean }[],
    };
  }

  const dayOfWeek = new Date(`${dateStr}T12:00:00Z`).getUTCDay(); // 0=Dom, 6=Sab
  if (dayOfWeek === 0) {
    return {
      closed: true,
      reason: "Domingos sin atención presencial.",
      slotMinutes: config.slotMinutes,
      slots: [],
    };
  }

  if (dayOfWeek === 6 && !config.allowSaturday) {
    return {
      closed: true,
      reason: "Sábados sin atención habilitada.",
      slotMinutes: config.slotMinutes,
      slots: [],
    };
  }

  const startStr = dayOfWeek === 6 ? config.saturdayStart : config.startTime;
  const endStr = dayOfWeek === 6 ? config.saturdayEnd : config.endTime;

  const startMin = toMinutes(startStr);
  const endMin = toMinutes(endStr);
  const step = ALLOWED_INTERVALS.includes(
    config.slotMinutes as (typeof ALLOWED_INTERVALS)[number]
  )
    ? config.slotMinutes
    : 30;

  const confirmedRows = await prisma.contactSubmission.findMany({
    where: {
      appointmentDate: dateStr,
      status: "confirmada",
      appointmentTime: { not: null },
    },
    select: { appointmentTime: true },
  });

  const occupiedSet = new Set(
    confirmedRows.map((r) => r.appointmentTime).filter(Boolean) as string[]
  );

  const isToday = dateStr === todayStr;
  const nowMinutes = isToday ? getChileCurrentMinutes() : -1;
  const lunchActive = dayOfWeek !== 6 && config.hasLunchBreak;
  const lunchStartMin = lunchActive ? toMinutes(config.lunchStart) : -1;
  const lunchEndMin = lunchActive ? toMinutes(config.lunchEnd) : -1;

  const slots: { time: string; available: boolean; isLunch?: boolean }[] = [];
  for (let m = startMin; m < endMin; m += step) {
    const time = toHHMM(m);
    const passedToday = isToday && m <= nowMinutes;
    const isLunch = lunchActive && m >= lunchStartMin && m < lunchEndMin;
    slots.push({
      time,
      available: !occupiedSet.has(time) && !passedToday && !isLunch,
      ...(isLunch ? { isLunch: true } : {}),
    });
  }

  return {
    closed: slots.length === 0,
    reason: slots.length === 0 ? "Sin bloques disponibles para este día." : null,
    slotMinutes: step,
    slots,
  };
}

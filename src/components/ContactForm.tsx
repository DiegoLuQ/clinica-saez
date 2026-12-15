"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export interface ServiceOption {
  id: number;
  name: string;
  price: number | null;
  isStandardConsult: boolean;
}

interface ContactFormProps {
  services: ServiceOption[];
  initialServiceName?: string;
}

interface SlotItem {
  time: string;
  available: boolean;
  isLunch?: boolean;
}

interface CreatedReservation {
  reservationCode: string;
  patientName: string;
  serviceName: string;
  appointmentDate: string;
  appointmentTime: string;
  emailSent: boolean;
}

function formatClp(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getTodayChile(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDateCl(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export default function ContactForm({
  services,
  initialServiceName,
}: ContactFormProps) {
  const defaultId = useMemo(() => {
    if (initialServiceName) {
      const match = services.find(
        (s) => s.name.toLowerCase() === initialServiceName.toLowerCase()
      );
      if (match) return match.id;
    }
    return services[0]?.id ?? 0;
  }, [services, initialServiceName]);

  const todayChile = useMemo(() => getTodayChile(), []);

  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [serviceId, setServiceId] = useState<number>(defaultId);
  const [appointmentDate, setAppointmentDate] = useState<string>(todayChile);
  const [appointmentTime, setAppointmentTime] = useState<string>("");
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotMinutes, setSlotMinutes] = useState<number>(30);
  const [closedReason, setClosedReason] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [modalReservation, setModalReservation] =
    useState<CreatedReservation | null>(null);

  useEffect(() => {
    setServiceId(defaultId);
  }, [defaultId]);

  useEffect(() => {
    if (!appointmentDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    setClosedReason(null);

    fetch(`/api/schedule/availability?date=${encodeURIComponent(appointmentDate)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setSlotMinutes(data.slotMinutes || 30);
        if (data.closed) {
          setSlots([]);
          setAppointmentTime("");
          setClosedReason(data.reason || "Sin atención en esta fecha.");
        } else {
          const list: SlotItem[] = data.slots || [];
          setSlots(list);
          const firstOpen = list.find((s) => s.available);
          setAppointmentTime(firstOpen ? firstOpen.time : "");
          if (!firstOpen && list.length > 0) {
            setClosedReason("Todos los horarios de este día están ocupados.");
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSlots([]);
          setClosedReason("No se pudo cargar la disponibilidad.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [appointmentDate]);

  const selectedService = services.find((s) => s.id === serviceId) ?? services[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!selectedService) {
      setFeedback({ type: "error", text: "Selecciona un servicio válido." });
      return;
    }
    if (!appointmentDate || !appointmentTime) {
      setFeedback({
        type: "error",
        text: "Selecciona un día y una hora disponible.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          patientEmail,
          patientPhone,
          serviceId: selectedService.id,
          appointmentDate,
          appointmentTime,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "No pudimos enviar tu solicitud.",
        });
        return;
      }

      setModalReservation({
        reservationCode: data.reservationCode,
        patientName,
        serviceName: data.serviceName || selectedService.name,
        appointmentDate: data.appointmentDate || appointmentDate,
        appointmentTime: data.appointmentTime || appointmentTime,
        emailSent: Boolean(data.emailSent),
      });

      setPatientName("");
      setPatientEmail("");
      setPatientPhone("");
      setNotes("");
    } catch {
      setFeedback({
        type: "error",
        text: "Error de conexión al enviar el formulario.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const modalWhatsappUrl = modalReservation
    ? getWhatsAppUrl(
        `Hola Clínica Sáez, acabo de solicitar una reserva con el código *${modalReservation.reservationCode}*.\n• Paciente: ${modalReservation.patientName}\n• Servicio: ${modalReservation.serviceName}\n• Fecha y hora: ${formatDateCl(modalReservation.appointmentDate)} a las ${modalReservation.appointmentTime} hrs`
      )
    : "";

  return (
    <>
      <form id="whatsapp-form" className="cs-form" onSubmit={handleSubmit}>
        {feedback && (
          <div className={`form-alert ${feedback.type}`}>{feedback.text}</div>
        )}

        <div className="form-group">
          <label htmlFor="patient-treatment">
            Servicio o consulta <span className="req-star">*</span>
          </label>
          <div className="input-icon-wrap service-select-wrap">
            <span className="field-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            <select
              id="patient-treatment"
              value={serviceId}
              onChange={(e) => setServiceId(Number(e.target.value))}
              required
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {selectedService?.price != null && (
              <span className="inline-price-badge">
                {formatClp(selectedService.price)}
              </span>
            )}
          </div>
        </div>

        <div className="form-group">
          <div className="input-icon-wrap">
            <span className="field-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </span>
            <input
              type="text"
              id="patient-name"
              aria-label="Nombre completo"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Nombre completo * (Ej: Camila Rojas)"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <div className="input-icon-wrap">
            <span className="field-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
            </span>
            <input
              type="email"
              id="patient-email"
              aria-label="Correo electrónico"
              value={patientEmail}
              onChange={(e) => setPatientEmail(e.target.value)}
              placeholder="Correo electrónico * (Ej: camila@correo.cl)"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <div className="input-icon-wrap">
            <span className="field-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </span>
            <input
              type="tel"
              id="patient-phone"
              aria-label="Teléfono o WhatsApp"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="Teléfono / WhatsApp * (Ej: +56 9 1234 5678)"
              required
            />
          </div>
        </div>

        <div className="form-two-cols">
          <div className="form-group">
            <label htmlFor="appointment-date">
              Día de reserva <span className="req-star">*</span>
            </label>
            <div className="input-icon-wrap">
              <span className="field-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </span>
              <input
                type="date"
                id="appointment-date"
                min={todayChile}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="appointment-time">
              Hora ({slotMinutes} min) <span className="req-star">*</span>
            </label>
            <div className="input-icon-wrap">
              <span className="field-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
              <select
                id="appointment-time"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
                disabled={loadingSlots || slots.length === 0}
                required
              >
                {loadingSlots && <option value="">Cargando...</option>}
                {!loadingSlots && slots.length === 0 && (
                  <option value="">Sin horas disponibles</option>
                )}
                {!loadingSlots &&
                  slots.map((slot) => (
                    <option
                      key={slot.time}
                      value={slot.time}
                      disabled={!slot.available}
                      style={
                        slot.available
                          ? undefined
                          : { color: "#9ca3af", backgroundColor: "#f3f4f6" }
                      }
                    >
                      {slot.time} hrs
                      {slot.available
                        ? ""
                        : slot.isLunch
                          ? " (Horario de almuerzo)"
                          : " (Ocupada)"}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </div>

        {closedReason && (
          <div className="form-alert error" style={{ marginTop: "-0.35rem" }}>
            {closedReason}
          </div>
        )}

        <div className="form-group">
          <div className="input-icon-wrap textarea-wrap">
            <span className="field-icon top" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <textarea
              id="patient-notes"
              aria-label="Comentario opcional"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Comentario opcional (Ej: consulta para adulto/adolescente, zona de interés...)"
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full shimmer-btn"
          disabled={submitting || !appointmentTime}
        >
          {submitting
            ? "Registrando reserva..."
            : "Solicitar reserva y confirmación →"}
        </button>
      </form>

      {modalReservation && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(16, 24, 16, 0.72)",
            backdropFilter: "blur(6px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <div
            style={{
              width: "min(100%, 460px)",
              background: "#f7f5f0",
              color: "#243022",
              borderRadius: "22px",
              padding: "2rem",
              border: "1.5px solid #c8a870",
              boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
              textAlign: "center",
            }}
          >
            <span className="section-eyebrow" style={{ marginBottom: "0.4rem" }}>
              Solicitud de Reserva Recibida
            </span>
            <h3
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "1.9rem",
                color: "#243022",
                marginBottom: "0.75rem",
              }}
            >
              Tu código de reserva
            </h3>

            <div
              style={{
                display: "inline-block",
                padding: "0.65rem 1.5rem",
                borderRadius: "14px",
                background: "#243022",
                color: "#dec38d",
                fontSize: "1.45rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                marginBottom: "1rem",
                border: "1px solid #c8a870",
              }}
            >
              {modalReservation.reservationCode}
            </div>

            <p
              style={{
                fontSize: "0.92rem",
                color: "#4a5648",
                marginBottom: "1.25rem",
                lineHeight: 1.55,
              }}
            >
              <strong>{modalReservation.serviceName}</strong>
              <br />
              Fecha solicitada:{" "}
              <strong>
                {formatDateCl(modalReservation.appointmentDate)} a las{" "}
                {modalReservation.appointmentTime} hrs
              </strong>
              <br />
              {modalReservation.emailSent
                ? "Te enviamos un correo con tu código. Envía tu reserva por WhatsApp para acelerar la confirmación."
                : "Envía tu reserva por WhatsApp con este código para confirmar tu hora con la clínica."}
            </p>

            <div style={{ display: "grid", gap: "0.65rem" }}>
              <a
                href={modalWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-full"
              >
                Enviar reserva por WhatsApp →
              </a>
              <button
                type="button"
                className="btn btn-outline btn-full"
                onClick={() => setModalReservation(null)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import { prisma } from "./prisma";
import { getWhatsAppUrl, WHATSAPP_DISPLAY } from "./whatsapp";

interface ContactMailPayload {
  reservationCode: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  serviceName: string;
  quotedPrice: number | null;
  appointmentDate: string | null;
  appointmentTime: string | null;
  notes: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatClp(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass || pass === "CAMBIAR_PASSWORD_SMTP") {
    return null;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE !== "false" && port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

async function getClinicRecipients(): Promise<string[]> {
  try {
    const activeRows = await prisma.notificationEmail.findMany({
      where: { active: true },
      select: { email: true },
    });
    const list = activeRows.map((r) => r.email).filter(Boolean);
    if (list.length > 0) return list;
  } catch {
    // fallback below
  }
  const fallback = process.env.CLINIC_NOTIFY_EMAIL?.trim() || "contacto@clinicasaez.cl";
  return [fallback];
}

export async function sendContactEmails(
  payload: ContactMailPayload
): Promise<{ sent: boolean; reason?: string }> {
  const transporter = createTransporter();
  if (!transporter) {
    return {
      sent: false,
      reason: "SMTP no configurado aún en .env",
    };
  }

  const from = process.env.MAIL_FROM || process.env.SMTP_USER!;
  const clinicRecipients = await getClinicRecipients();

  const logoPath = path.join(
    process.cwd(),
    "public",
    "imgs",
    "webp",
    "logo-rectangular-saez.webp"
  );
  const hasLogo = fs.existsSync(logoPath);

  const safeCode = escapeHtml(payload.reservationCode);
  const safeName = escapeHtml(payload.patientName);
  const safeEmail = escapeHtml(payload.patientEmail);
  const safePhone = escapeHtml(payload.patientPhone);
  const safeService = escapeHtml(payload.serviceName);
  const safeDateTime =
    payload.appointmentDate && payload.appointmentTime
      ? `${escapeHtml(payload.appointmentDate.split("-").reverse().join("/"))} a las ${escapeHtml(payload.appointmentTime)} hrs`
      : "Por coordinar";
  const safeNotes = payload.notes
    ? escapeHtml(payload.notes)
    : "Sin comentarios adicionales";
  const priceRow =
    payload.quotedPrice !== null
      ? `<tr>
           <td style="padding:8px 0;color:#5b6659;font-size:14px;">Valor consulta estándar:</td>
           <td style="padding:8px 0;color:#243022;font-weight:700;font-size:14px;text-align:right;">${formatClp(payload.quotedPrice)}</td>
         </tr>`
      : "";

  const logoBlock = hasLogo
    ? `<img src="cid:clinica-saez-logo" alt="Clínica Sáez" style="height:56px;width:auto;display:block;margin:0 auto 12px;" />`
    : "";

  const patientHtml = `
    <div style="background:#f7f5f0;padding:28px 14px;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#243022;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid rgba(200,168,112,0.45);box-shadow:0 12px 32px rgba(22,32,21,0.08);">
        <div style="background:linear-gradient(145deg,#162015 0%,#243022 65%,#384735 100%);padding:28px 24px;text-align:center;border-bottom:3px solid #c8a870;">
          ${logoBlock}
          <h1 style="margin:0;font-family:Georgia,serif;font-size:24px;font-weight:600;color:#f7f5f0;letter-spacing:0.03em;">
            ¡Gracias por escribirnos, ${safeName}!
          </h1>
          <p style="margin:8px 0 0;font-size:13px;color:#dec38d;letter-spacing:0.08em;text-transform:uppercase;">
            Clínica Sáez · Dr. Cristian Sáez · Iquique
          </p>
        </div>

        <div style="padding:28px 26px;line-height:1.65;font-size:15px;color:#2e3a2c;">
          <p style="margin:0 0 14px;">
            Hemos recibido con éxito tu solicitud de atención dermatológica y estética. Para nosotros es un gusto acompañarte en el cuidado de tu piel.
          </p>
          <p style="margin:0 0 18px;">
            Nuestro equipo revisará tus datos y se pondrá en contacto contigo a la brevedad para confirmar disponibilidad de horario:
          </p>

          <div style="background:#f7f5f0;border:1px solid rgba(200,168,112,0.4);border-radius:12px;padding:16px 18px;margin-bottom:20px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:8px 0;color:#5b6659;font-size:14px;">Código de reserva:</td>
                <td style="padding:8px 0;color:#243022;font-weight:700;font-size:15px;text-align:right;letter-spacing:0.06em;">${safeCode}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#5b6659;font-size:14px;">Día y hora solicitada:</td>
                <td style="padding:8px 0;color:#243022;font-weight:700;font-size:14px;text-align:right;">${safeDateTime}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#5b6659;font-size:14px;">Servicio / Consulta:</td>
                <td style="padding:8px 0;color:#243022;font-weight:700;font-size:14px;text-align:right;">${safeService}</td>
              </tr>
              ${priceRow}
              <tr>
                <td style="padding:8px 0;color:#5b6659;font-size:14px;">Teléfono registrado:</td>
                <td style="padding:8px 0;color:#243022;font-weight:600;font-size:14px;text-align:right;">${safePhone}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#5b6659;font-size:14px;vertical-align:top;">Comentarios:</td>
                <td style="padding:8px 0;color:#243022;font-size:14px;text-align:right;">${safeNotes}</td>
              </tr>
            </table>
          </div>

          <div style="text-align:center;margin:22px 0;">
            <a href="${getWhatsAppUrl()}" style="display:inline-block;background:linear-gradient(135deg,#ebd096 0%,#c9a15a 100%);color:#1f281d;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px;font-size:14px;">
              Escribir directo por WhatsApp
            </a>
          </div>

          <p style="margin:18px 0 0;font-size:13px;color:#5b6659;text-align:center;">
            Riquelme 776, oficina 303, Edificio Galeno, Iquique · Tel. ${WHATSAPP_DISPLAY}
          </p>
        </div>
      </div>
    </div>
  `;

  const clinicHtml = `
    <div style="font-family:Arial,sans-serif;color:#1f281d;max-width:600px;margin:0 auto;border:1px solid #d5cfc2;border-radius:14px;overflow:hidden;">
      <div style="background:#243022;color:#f7f5f0;padding:18px 24px;border-bottom:3px solid #c8a870;">
        <h2 style="margin:0;font-size:18px;color:#dec38d;">Nuevo registro en el formulario web</h2>
        <p style="margin:4px 0 0;font-size:13px;color:#f7f5f0;">Se ha registrado una nueva solicitud desde clinicasaez.cl</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr style="border-bottom:1px solid #ebe6dc;">
            <td style="padding:9px 0;color:#5b6659;width:165px;"><strong>Código reserva:</strong></td>
            <td style="padding:9px 0;color:#1f281d;"><strong>${safeCode}</strong> (Pendiente de confirmación)</td>
          </tr>
          <tr style="border-bottom:1px solid #ebe6dc;">
            <td style="padding:9px 0;color:#5b6659;"><strong>Día y hora:</strong></td>
            <td style="padding:9px 0;color:#1f281d;"><strong>${safeDateTime}</strong></td>
          </tr>
          <tr style="border-bottom:1px solid #ebe6dc;">
            <td style="padding:9px 0;color:#5b6659;width:165px;"><strong>Paciente:</strong></td>
            <td style="padding:9px 0;color:#1f281d;">${safeName}</td>
          </tr>
          <tr style="border-bottom:1px solid #ebe6dc;">
            <td style="padding:9px 0;color:#5b6659;"><strong>Correo:</strong></td>
            <td style="padding:9px 0;color:#1f281d;">${safeEmail}</td>
          </tr>
          <tr style="border-bottom:1px solid #ebe6dc;">
            <td style="padding:9px 0;color:#5b6659;"><strong>Teléfono / WhatsApp:</strong></td>
            <td style="padding:9px 0;color:#1f281d;">${safePhone}</td>
          </tr>
          <tr style="border-bottom:1px solid #ebe6dc;">
            <td style="padding:9px 0;color:#5b6659;"><strong>Servicio elegido:</strong></td>
            <td style="padding:9px 0;color:#1f281d;"><strong>${safeService}</strong></td>
          </tr>
          ${
            payload.quotedPrice !== null
              ? `<tr style="border-bottom:1px solid #ebe6dc;">
                   <td style="padding:9px 0;color:#5b6659;"><strong>Valor consulta:</strong></td>
                   <td style="padding:9px 0;color:#1f281d;">${formatClp(payload.quotedPrice)}</td>
                 </tr>`
              : ""
          }
          <tr>
            <td style="padding:9px 0;color:#5b6659;vertical-align:top;"><strong>Comentarios:</strong></td>
            <td style="padding:9px 0;color:#1f281d;">${safeNotes}</td>
          </tr>
        </table>
      </div>
    </div>
  `;

  const attachments = hasLogo
    ? [
        {
          filename: "logo-clinica-saez.webp",
          path: logoPath,
          cid: "clinica-saez-logo",
        },
      ]
    : [];

  await Promise.all([
    transporter.sendMail({
      from,
      to: payload.patientEmail,
      subject: "Recibimos tu solicitud en Clínica Sáez · Iquique",
      html: patientHtml,
      attachments,
    }),
    transporter.sendMail({
      from,
      to: clinicRecipients.join(", "),
      replyTo: payload.patientEmail,
      subject: `Nuevo registro web: ${payload.patientName} — ${payload.serviceName}`,
      html: clinicHtml,
    }),
  ]);

  return { sent: true };
}

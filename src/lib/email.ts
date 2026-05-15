import { Resend } from "resend";

let _resend: Resend | null = null;

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

const FROM = process.env.RESEND_FROM_EMAIL ?? "alertas@gestor-ic.app";

async function send(to: string | string[], subject: string, html: string) {
  const resend = getResend();
  if (!resend) return; // not configured — skip silently
  const recipients = Array.isArray(to) ? to : [to];
  if (recipients.length === 0) return;
  await resend.emails.send({ from: FROM, to: recipients, subject, html });
}

// ── Templates ────────────────────────────────────────────────────────────────

function baseLayout(title: string, body: string) {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:Inter,Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden">
        <!-- Header -->
        <tr><td style="background:#1E40AF;padding:20px 28px">
          <span style="color:#fff;font-size:18px;font-weight:700">GestorIC</span>
          <span style="color:#93C5FD;font-size:14px;margin-left:12px">${title}</span>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:28px">${body}</td></tr>
        <!-- Footer -->
        <tr><td style="padding:16px 28px;border-top:1px solid #E2E8F0;background:#F8FAFC">
          <p style="margin:0;font-size:11px;color:#94A3B8">
            Este mensaje fue generado automáticamente por GestorIC. No responder a este correo.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function badge(text: string, color: string) {
  return `<span style="display:inline-block;padding:2px 10px;border-radius:99px;font-size:11px;font-weight:600;background:${color};color:#fff">${text}</span>`;
}

// ── Send functions ────────────────────────────────────────────────────────────

export async function sendTaskDelayedEmail(params: {
  projectName: string;
  projectCode: string;
  taskCount: number;
  toEmails: string[];
}) {
  const { projectName, projectCode, taskCount, toEmails } = params;
  const subject = `[GestorIC] ${taskCount} tarea${taskCount !== 1 ? "s" : ""} vencida${taskCount !== 1 ? "s" : ""} — ${projectCode}`;

  const body = `
    <p style="margin:0 0 16px;font-size:15px;color:#0F172A">
      ${badge("Tarea vencida", "#D97706")}
    </p>
    <p style="margin:0 0 12px;font-size:14px;color:#0F172A">
      El proyecto <strong>${projectCode} — ${projectName}</strong> tiene
      <strong>${taskCount} tarea${taskCount !== 1 ? "s" : ""} vencida${taskCount !== 1 ? "s" : ""}</strong>
      sin completar.
    </p>
    <p style="margin:0 0 20px;font-size:14px;color:#64748B">
      Revisá el detalle del proyecto y asigná las tareas pendientes.
    </p>
    <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/proyectos"
       style="display:inline-block;padding:10px 20px;background:#1E40AF;color:#fff;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none">
      Ver proyectos
    </a>`;

  await send(toEmails, subject, baseLayout("Alerta de tareas", body));
}

export async function sendProgressDeviationEmail(params: {
  projectName: string;
  projectCode: string;
  deviation: number;
  timeElapsed: number;
  progress: number;
  toEmails: string[];
}) {
  const { projectName, projectCode, deviation, timeElapsed, progress, toEmails } = params;
  const subject = `[GestorIC] Desvío de avance ${deviation}% — ${projectCode}`;

  const body = `
    <p style="margin:0 0 16px;font-size:15px;color:#0F172A">
      ${badge("Desvío de avance", "#DC2626")}
    </p>
    <p style="margin:0 0 12px;font-size:14px;color:#0F172A">
      El proyecto <strong>${projectCode} — ${projectName}</strong> presenta un desvío significativo:
    </p>
    <table style="margin:0 0 20px;border:1px solid #E2E8F0;border-radius:6px;overflow:hidden;width:100%">
      <tr style="background:#F8FAFC">
        <td style="padding:10px 16px;font-size:13px;color:#64748B;font-weight:600">Tiempo transcurrido</td>
        <td style="padding:10px 16px;font-size:14px;color:#0F172A;font-weight:700">${timeElapsed}%</td>
      </tr>
      <tr>
        <td style="padding:10px 16px;font-size:13px;color:#64748B;font-weight:600">Avance real</td>
        <td style="padding:10px 16px;font-size:14px;color:#0F172A;font-weight:700">${progress}%</td>
      </tr>
      <tr style="background:#FEF2F2">
        <td style="padding:10px 16px;font-size:13px;color:#DC2626;font-weight:600">Desvío</td>
        <td style="padding:10px 16px;font-size:14px;color:#DC2626;font-weight:700">${deviation}%</td>
      </tr>
    </table>
    <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/proyectos"
       style="display:inline-block;padding:10px 20px;background:#1E40AF;color:#fff;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none">
      Ver proyecto
    </a>`;

  await send(toEmails, subject, baseLayout("Alerta de desvío", body));
}

export async function sendInvoiceOverdueEmail(params: {
  projectName: string;
  projectCode: string;
  invoiceCount: number;
  toEmails: string[];
}) {
  const { projectName, projectCode, invoiceCount, toEmails } = params;
  const subject = `[GestorIC] ${invoiceCount} factura${invoiceCount !== 1 ? "s" : ""} vencida${invoiceCount !== 1 ? "s" : ""} — ${projectCode}`;

  const body = `
    <p style="margin:0 0 16px;font-size:15px;color:#0F172A">
      ${badge("Factura vencida", "#DC2626")}
    </p>
    <p style="margin:0 0 12px;font-size:14px;color:#0F172A">
      El proyecto <strong>${projectCode} — ${projectName}</strong> tiene
      <strong>${invoiceCount} factura${invoiceCount !== 1 ? "s" : ""} vencida${invoiceCount !== 1 ? "s" : ""}</strong>
      sin cobrar.
    </p>
    <p style="margin:0 0 20px;font-size:14px;color:#64748B">
      Revisá el estado de cobranzas y actualizá el seguimiento.
    </p>
    <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/facturas"
       style="display:inline-block;padding:10px 20px;background:#1E40AF;color:#fff;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none">
      Ver cobranzas
    </a>`;

  await send(toEmails, subject, baseLayout("Alerta de cobranzas", body));
}

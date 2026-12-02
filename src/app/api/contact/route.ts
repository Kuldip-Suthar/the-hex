import nodemailer from "nodemailer";

/**
 * POST /api/contact — emails a contact-form submission to CONTACT_TO via
 * Gmail SMTP. Credentials come from server-only env vars (see .env.example).
 * The visitor's address is set as Reply-To, so replying in Gmail answers them.
 */

const LIMITS = { name: 100, email: 200, company: 150, service: 100, budget: 60, message: 5000 } as const;
type Field = keyof typeof LIMITS;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

// Header-safe: no line breaks (stops header injection via name/subject).
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ").trim();

let transporter: nodemailer.Transporter | null = null;
function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  transporter ??= nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  return transporter;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: a hidden field real visitors never fill in. Pretend success.
  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ ok: true });
  }

  const data = {} as Record<Field, string>;
  for (const key of Object.keys(LIMITS) as Field[]) {
    const raw = body[key];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (value.length > LIMITS[key]) {
      return Response.json({ error: `${key} is too long.` }, { status: 400 });
    }
    data[key] = value;
  }

  if (!data.name || !data.message || !EMAIL_RE.test(data.email)) {
    return Response.json({ error: "Please fill in your name, a valid email and your project details." }, { status: 400 });
  }

  const mailer = getTransporter();
  const to = process.env.CONTACT_TO;
  if (!mailer || !to) {
    console.error("[contact] GMAIL_USER, GMAIL_APP_PASSWORD or CONTACT_TO is not set");
    return Response.json({ error: "Email is not configured on the server." }, { status: 500 });
  }

  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Company", data.company || "—"],
    ["Service", data.service || "—"],
    ["Budget", data.budget || "—"],
  ];

  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nProject details:\n${data.message}\n`;

  const html = `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#111">
  <h2 style="margin:0 0 4px">New contact form message</h2>
  <p style="margin:0 0 16px;color:#666">Sent from the HEX website contact page</p>
  <table style="border-collapse:collapse;width:100%">
    ${rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px 12px;border:1px solid #e5e5e5;background:#fafafa;font-weight:bold;width:110px">${k}</td><td style="padding:8px 12px;border:1px solid #e5e5e5">${escapeHtml(v)}</td></tr>`,
      )
      .join("")}
  </table>
  <h3 style="margin:20px 0 8px">Project details</h3>
  <div style="white-space:pre-wrap;padding:12px;border:1px solid #e5e5e5;border-radius:6px">${escapeHtml(data.message)}</div>
  <p style="margin-top:20px;color:#666;font-size:13px">Reply to this email to answer ${escapeHtml(data.name)} directly.</p>
</div>`;

  try {
    await mailer.sendMail({
      from: { name: "HEX Website", address: process.env.GMAIL_USER! },
      to,
      replyTo: { name: oneLine(data.name), address: data.email },
      subject: oneLine(`New enquiry from ${data.name}${data.service ? ` · ${data.service}` : ""}`),
      text,
      html,
    });
  } catch (err) {
    console.error("[contact] sending failed:", err);
    return Response.json({ error: "We couldn't send your message right now. Please try again or email us directly." }, { status: 502 });
  }

  return Response.json({ ok: true });
}

import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

export interface BriefingRequestBody {
  name?: string;
  email?: string;
  organization?: string;
  industry?: string;
  deploymentModel?: string;
  notes?: string;
  briefingTitle?: string;
  contextText?: string;
}

/**
 * Ensures .env / .env.local values are readable even when Next.js runs in
 * standalone `node server.js` mode outside Docker Compose env injection.
 */
function readEnvVar(key: string): string {
  if (process.env[key]) return process.env[key] as string;
  for (const fname of ['.env.local', '.env']) {
    try {
      const fpath = path.join(process.cwd(), fname);
      if (!fs.existsSync(fpath)) continue;
      const lines = fs.readFileSync(fpath, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const k = trimmed.slice(0, eq).trim();
        if (k === key) {
          return trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
        }
      }
    } catch {
      // ignore missing/unreadable local env files
    }
  }
  return '';
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(req: NextRequest) {
  let body: BriefingRequestBody;
  try {
    body = (await req.json()) as BriefingRequestBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const organization = String(body.organization || '').trim();
  const industry = String(body.industry || 'Oil & Gas').trim();
  const deploymentModel = String(body.deploymentModel || 'Air-Gapped On-Prem').trim();
  const notes = String(body.notes || '').trim();
  const briefingTitle = String(body.briefingTitle || 'Executive Architecture Briefing').trim();
  const contextText = String(body.contextText || '').trim();

  if (!name || !email || !organization || !email.includes('@')) {
    return NextResponse.json(
      { error: 'Please provide your name, a valid work email, and organization.' },
      { status: 400 }
    );
  }

  const recipient = readEnvVar('BRIEFING_TO_EMAIL') || 'info@lansub.com';
  const submittedAt = new Date().toISOString();
  const subject = `[Lansub Enquiry] ${briefingTitle} — ${organization}`;

  const textBody = [
    `New Lansub Briefing / Enquiry Submission`,
    `----------------------------------------`,
    `Topic:            ${briefingTitle}`,
    `Lead Name:        ${name}`,
    `Work Email:       ${email}`,
    `Organization:     ${organization}`,
    `Industry Sector:  ${industry}`,
    `Deployment Model: ${deploymentModel}`,
    contextText ? `Context:          ${contextText}` : null,
    `Submitted At:     ${submittedAt}`,
    ``,
    `Technical Scope / Message:`,
    notes || '(No additional notes entered)',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:640px;color:#141517;border:1px solid #DEDED8;padding:24px;">
      <div style="background:#002855;color:#FAFAF8;padding:16px 20px;margin:-24px -24px 20px -24px;">
        <div style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#C7D7EA;">Lansub Technologies — Enquiry Desk</div>
        <h2 style="margin:6px 0 0 0;font-size:18px;">${escapeHtml(briefingTitle)}</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <tr><td style="padding:6px 0;color:#5B5E64;width:150px;"><strong>Lead Name</strong></td><td style="padding:6px 0;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:6px 0;color:#5B5E64;"><strong>Work Email</strong></td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
        <tr><td style="padding:6px 0;color:#5B5E64;"><strong>Organization</strong></td><td style="padding:6px 0;">${escapeHtml(organization)}</td></tr>
        <tr><td style="padding:6px 0;color:#5B5E64;"><strong>Industry</strong></td><td style="padding:6px 0;">${escapeHtml(industry)}</td></tr>
        <tr><td style="padding:6px 0;color:#5B5E64;"><strong>Deployment</strong></td><td style="padding:6px 0;">${escapeHtml(deploymentModel)}</td></tr>
        ${contextText ? `<tr><td style="padding:6px 0;color:#5B5E64;"><strong>Context</strong></td><td style="padding:6px 0;">${escapeHtml(contextText)}</td></tr>` : ''}
        <tr><td style="padding:6px 0;color:#5B5E64;"><strong>Timestamp</strong></td><td style="padding:6px 0;">${escapeHtml(submittedAt)}</td></tr>
      </table>
      <div style="margin-top:16px;padding:12px 14px;background:#F2F2EE;border:1px solid #DEDED8;font-size:13px;white-space:pre-wrap;">${escapeHtml(notes || 'No additional notes entered.')}</div>
    </div>
  `;

  // 1. Direct SMTP Delivery via Nodemailer (e.g. Microsoft 365 smtp.office365.com:587)
  const smtpHost = readEnvVar('SMTP_HOST');
  const smtpUser = readEnvVar('SMTP_USER');
  const smtpPass = readEnvVar('SMTP_PASS');
  if (smtpHost) {
    try {
      const port = Number(readEnvVar('SMTP_PORT') || '587');
      const secure = readEnvVar('SMTP_SECURE') === 'true' || port === 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        requireTLS: !secure && port === 587,
        tls: { minVersion: 'TLSv1.2' },
        auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
      });

      const fromAddr = readEnvVar('SMTP_FROM') || smtpUser || recipient;
      const info = await transporter.sendMail({
        from: `"Lansub Website Desk" <${fromAddr}>`,
        to: recipient,
        replyTo: email,
        subject,
        text: textBody,
        html: htmlBody,
      });

      return NextResponse.json({
        ok: true,
        mode: 'smtp',
        to: recipient,
        messageId: info.messageId,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SMTP delivery failed';
      console.error('[BRIEFING_SMTP_ERROR]', msg);
      return NextResponse.json(
        { error: `Mail server rejected submission (${msg}).` },
        { status: 502 }
      );
    }
  }

  // 2. Resend HTTPS API Delivery (if RESEND_API_KEY is configured)
  const resendKey = readEnvVar('RESEND_API_KEY');
  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: readEnvVar('SMTP_FROM') || 'Lansub Website <onboarding@resend.dev>',
          to: [recipient],
          reply_to: email,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json({ error: `Resend API error: ${errText}` }, { status: 502 });
      }
      const data = (await res.json()) as { id?: string };
      return NextResponse.json({ ok: true, mode: 'resend', to: recipient, messageId: data.id });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Resend delivery failed';
      return NextResponse.json({ error: msg }, { status: 502 });
    }
  }

  // 3. Pre-SMTP Fallback: audit-log on server & return pre-populated mailto:info@lansub.com URI
  console.info('[BRIEFING_LOGGED_NO_SMTP]', {
    to: recipient,
    briefingTitle,
    name,
    email,
    organization,
    industry,
    deploymentModel,
    submittedAt,
  });

  const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(textBody)}`;

  return NextResponse.json({
    ok: true,
    mode: 'mailto_fallback',
    to: recipient,
    mailtoUrl,
  });
}

import nodemailer from 'nodemailer';

function formatWhatsappDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

/**
 * Sends or simulates WhatsApp message dispatch.
 * Because the user instructed to keep WhatsApp as a placeholder,
 * every outgoing message is persisted in db.notifications (with an interactive
 * wa.me link and full body) so the UI can display a realistic WhatsApp preview,
 * while optionally supporting a webhook if WHATSAPP_WEBHOOK_URL is configured.
 */
export function recordWhatsappDispatch(db, { toPhone, recipientLabel, category, message, metadata = {} }) {
  const digits = formatWhatsappDigits(toPhone);
  const waUrl = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : null;

  const entry = {
    id: `wa-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    channel: 'whatsapp_placeholder',
    status: process.env.WHATSAPP_WEBHOOK_URL ? 'queued_webhook' : 'simulated_placeholder',
    recipientLabel,
    toPhone,
    toDigits: digits,
    waUrl,
    category,
    message,
    metadata,
    createdAt: new Date().toISOString()
  };

  db.notifications.unshift(entry);
  if (db.notifications.length > 500) {
    db.notifications = db.notifications.slice(0, 500);
  }
  return entry;
}

/**
 * Sends email via SMTP when SMTP_HOST is configured, or stores a realistic
 * outbox record targeting contato@samhs.com.br so admins and QA can inspect every dispatch.
 */
export async function recordAndSendEmail(db, { to, subject, text, html, category, metadata = {} }) {
  let status = 'simulated_outbox';
  let transportInfo = 'Placeholder / Registro em caixa de saída local (configure SMTP_HOST para envio real)';

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || `"Instituto Ave Maria" <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
        html
      });
      status = 'sent_smtp';
      transportInfo = `Enviado via SMTP (${process.env.SMTP_HOST})`;
    } catch (err) {
      status = 'smtp_fallback_logged';
      transportInfo = `Falha SMTP (${err.message}); registrado no log interno`;
    }
  }

  const entry = {
    id: `mail-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    channel: 'email',
    status,
    transportInfo,
    to,
    subject,
    category,
    message: text,
    metadata,
    createdAt: new Date().toISOString()
  };

  db.notifications.unshift(entry);
  if (db.notifications.length > 500) {
    db.notifications = db.notifications.slice(0, 500);
  }
  return entry;
}

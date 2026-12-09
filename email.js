// Email notifications for the Bears player portal.
//
// Reads SMTP credentials from environment variables only. No password or
// API key is stored here or anywhere in the repo. Set these on Render
// (or in the local environment) when an email account is ready:
//   SMTP_HOST, SMTP_PORT (default 587), SMTP_SECURE (true if port 465),
//   SMTP_USER, SMTP_PASS, SMTP_FROM (defaults to SMTP_USER),
//   PORTAL_URL (defaults to the live portal URL).
//
// If SMTP is not configured, or if sending fails, the send is a silent
// no-op: it logs and returns false. It never throws, so it never blocks
// or breaks a save. The activity log is the reliable record; email is
// a best-effort extra.
//
// Recipients for a change to player X: every coach with an email on file,
// plus player X if they have an email on file.

let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch (e) {
  // nodemailer not installed; email stays disabled.
}

function makeTransport() {
  if (!nodemailer) return null;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  return nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
}

async function sendMail({ to, subject, text }) {
  const transport = makeTransport();
  if (!transport) {
    console.log('Email not configured, skipping send. Subject:', subject);
    return false;
  }
  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      text,
    });
    return true;
  } catch (e) {
    console.log('Email send failed:', e.message);
    return false;
  }
}

// Notify the coaches and the affected player about a change.
// db: the db wrapper from db.js (has .prepare). Never throws.
async function notifyChange(db, { playerId, playerName, actorName, action, detail }) {
  try {
    const coaches = await db.prepare(
      "SELECT email FROM users WHERE role = 'coach' AND email IS NOT NULL AND TRIM(email) != ''"
    ).all();
    const player = await db.prepare('SELECT email FROM users WHERE id = ?').get(playerId);
    const to = [...new Set([
      ...coaches.map((c) => c.email),
      ...(player && player.email ? [player.email] : []),
    ])];
    if (!to.length) {
      console.log('Email: no recipients on file for', playerName);
      return false;
    }
    const portal = process.env.PORTAL_URL || 'https://bears-player-portal.onrender.com';
    const when = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
    const text = [
      `Hi,`,
      ``,
      `${actorName} ${action} for ${playerName}.`,
      detail ? `What changed: ${detail}` : '',
      `When: ${when}`,
      ``,
      `See it in the portal: ${portal}/players/${playerId}`,
      ``,
      `Smiths Falls Bears Player Portal`,
    ].filter(Boolean).join('\n');
    const subject = `${playerName} ${action}`;
    return sendMail({ to, subject, text });
  } catch (e) {
    console.log('Email notify failed:', e.message);
    return false;
  }
}

module.exports = { sendMail, notifyChange };

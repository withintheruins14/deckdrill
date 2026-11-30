// Sends messages collected by the agent or the contact form to the site inbox via Resend.
// Env: RESEND_API_KEY, CONTACT_EMAIL_TO, and optionally CONTACT_EMAIL_FROM
// (defaults to an address on deckdrill.app, which is verified in Resend).
export const messageKinds = ["bug", "feature-request", "question", "voice-cloning", "deck-request", "other"] as const;

export type ContactMessage = {
  name: string;
  email: string;
  kind: (typeof messageKinds)[number];
  details: string;
};

export async function sendContactMessage(message: ContactMessage) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL_TO;
  if (!apiKey || !to) return { sent: false, error: "The inbox isn't set up yet" };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_EMAIL_FROM ?? "deckdrill <hola@deckdrill.app>",
      to,
      reply_to: message.email,
      subject: `[deckdrill] ${message.kind} from ${message.name}`,
      text: `Name: ${message.name}\nEmail: ${message.email}\nType: ${message.kind}\n\n${message.details}\n\n— sent from deckdrill`,
    }),
  });
  return res.ok ? { sent: true } : { sent: false, error: `Email service returned ${res.status}` };
}

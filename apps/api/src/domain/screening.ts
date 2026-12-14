const SCAM = [
  /send (me )?(money|cash|upi)/i,
  /\bcrypto\b/i,
  /investment opportunity/i,
  /\botp\b/i,
  /whatsapp/i,
  /telegram/i,
  /gift card/i,
];

const PHONE = /(?:\+?\d[\s-]?){8,}\d/;

const SLURS = [
  "chutiya",
  "madarchod",
  "behenchod",
  "bitch",
  "slut",
  "whore",
];

export interface ScreenResult {
  ok: boolean;
  code?: "scam" | "phone" | "abuse";
  message?: string;
}

export function screenMessage(body: string): ScreenResult {
  const text = body.trim();
  if (!text) return { ok: false, code: "abuse", message: "Write something first." };
  if (text.length > 2000) return { ok: false, code: "abuse", message: "That message is too long." };
  if (SCAM.some((pattern) => pattern.test(text)) || PHONE.test(text)) {
    return {
      ok: false,
      code: PHONE.test(text) && !SCAM.some((pattern) => pattern.test(text)) ? "phone" : "scam",
      message: "That looks like a number or a payment ask. Keep it in the chat until you know each other.",
    };
  }
  const lower = text.toLowerCase();
  if (SLURS.some((word) => lower.includes(word))) {
    return { ok: false, code: "abuse", message: "That language isn't allowed here." };
  }
  return { ok: true };
}

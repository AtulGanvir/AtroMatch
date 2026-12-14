export function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s()-]/g, "");
  if (/^\d{10}$/.test(compact)) return `+91${compact}`;
  if (/^\+\d{8,15}$/.test(compact)) return compact;
  return null;
}

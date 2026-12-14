import fs from "node:fs";
import path from "node:path";

const banned = /\b(kundli|kundali|gunas?|kootas?|nakshatra|rashis?|manglik|mangal|dosha|lagna|ayanamsa|varna|vashya|tara|yoni|graha|maitri|gana|bhakoot|nadi|dasha|navamsa|ashtakoota?)\b/i;
const root = path.resolve("apps/mobile/src");
const allow = new Set();
const hits = [];

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(name)) {
      if (full.includes(`${path.sep}why${path.sep}`) || full.endsWith(`${path.sep}astrology.tsx`)) continue;
      const text = fs.readFileSync(full, "utf8");
      const match = text.match(banned);
      if (match && !allow.has(full)) hits.push(`${path.relative(process.cwd(), full)}: ${match[0]}`);
    }
  }
}

walk(root);
if (hits.length) {
  console.error(hits.join("\n"));
  process.exit(1);
}
console.log("primary mobile copy has no astrology jargon");

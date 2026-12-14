import assert from "node:assert/strict";
import test from "node:test";
import { diversify, preferenceFit, rankScore } from "./ranking";

test("balanced ranking matches the published worked example", () => {
  const y = rankScore({ guna: 18.5, weight: "balanced", manglikPenalty: false, preference: 0.9, mutual: 0.8, responsiveness: 0.9, quality: 0.8 });
  const x = rankScore({ guna: 29.5, weight: "balanced", manglikPenalty: false, preference: 0.55, mutual: 0.5, responsiveness: 0.6, quality: 0.7 });
  const z = rankScore({ guna: 27, weight: "balanced", manglikPenalty: false, preference: 0.75, mutual: 0.65, responsiveness: 0.5, quality: 0.6 });
  assert.ok(Math.abs(y - 75.4167) < 0.01);
  assert.ok(Math.abs(x - 64.3333) < 0.01);
  assert.ok(y > z && z > x);
});

test("stars-first pulls the low-harmony candidate down to 68.6", () => {
  const y = rankScore({ guna: 18.5, weight: "stars", manglikPenalty: false, preference: 0.9, mutual: 0.8, responsiveness: 0.9, quality: 0.8 });
  assert.ok(Math.abs(y - 68.5516) < 0.02);
});

test("a manglik mismatch the user cares about multiplies only the astro term", () => {
  const plain = rankScore({ guna: 27, weight: "balanced", manglikPenalty: false, preference: 0.75, mutual: 0.65, responsiveness: 0.5, quality: 0.6 });
  const penalised = rankScore({ guna: 27, weight: "balanced", manglikPenalty: true, preference: 0.75, mutual: 0.65, responsiveness: 0.5, quality: 0.6 });
  assert.ok(penalised < plain);
});

test("astrology off ignores guna", () => {
  const low = rankScore({ guna: 10, weight: "off", manglikPenalty: false, preference: 0.5, mutual: 0.5, responsiveness: 0.5, quality: 0.5 });
  const high = rankScore({ guna: 36, weight: "off", manglikPenalty: false, preference: 0.5, mutual: 0.5, responsiveness: 0.5, quality: 0.5 });
  assert.equal(low, high);
});

test("preference fit rewards shared intent, distance and language", () => {
  const close = preferenceFit({
    intent: "serious",
    theirIntent: "serious",
    distanceKm: 2,
    maxDistanceKm: 50,
    diet: "vegetarian",
    theirDiet: "vegetarian",
    drinking: null,
    theirDrinking: null,
    smoking: null,
    theirSmoking: null,
    languages: ["English", "Kannada"],
    theirLanguages: ["Kannada"],
  });
  const far = preferenceFit({
    intent: "serious",
    theirIntent: "dating",
    distanceKm: 50,
    maxDistanceKm: 50,
    diet: "vegetarian",
    theirDiet: "non-vegetarian",
    drinking: null,
    theirDrinking: null,
    smoking: null,
    theirSmoking: null,
    languages: ["English"],
    theirLanguages: ["Hindi"],
  });
  assert.ok(close > far);
});

test("diversify caps one vibe and lifts standouts", () => {
  const rows = Array.from({ length: 8 }, (_, index) => ({
    id: String(index),
    vibe: index < 6 ? "Calm Soul" : "Fire Starter",
    cosmic: 90 - index,
    rank: 90 - index,
  }));
  const picked = diversify(rows, 6);
  const calm = picked.filter((row) => row.vibe === "Calm Soul").length;
  assert.ok(calm <= 2);
  assert.equal(picked.filter((row) => row.standout).length, 2);
  assert.equal(picked[0].standout, true);
});

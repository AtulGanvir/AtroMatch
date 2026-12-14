import assert from "node:assert/strict";
import test from "node:test";

const API = process.env.API_URL ?? "http://127.0.0.1:8088";

function jpeg(): Blob {
  const bytes = new Uint8Array(2048);
  bytes[0] = 0xff;
  bytes[1] = 0xd8;
  bytes[2] = 0xff;
  return new Blob([bytes], { type: "image/jpeg" });
}

async function json(path: string, init: RequestInit = {}): Promise<{ status: number; body: Record<string, unknown> }> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...(init.headers ?? {}) },
  });
  const text = await response.text();
  return { status: response.status, body: text ? (JSON.parse(text) as Record<string, unknown>) : {} };
}

async function signup(phone: string) {
  const otp = await json("/v1/auth/otp", { method: "POST", body: JSON.stringify({ phone }) });
  assert.equal(otp.status, 201, JSON.stringify(otp.body));
  const code = (otp.body.devCode as string) ?? "000000";
  const session = await json("/v1/auth/verify", { method: "POST", body: JSON.stringify({ phone, code }) });
  assert.equal(session.status, 201, JSON.stringify(session.body));
  return session.body.accessToken as string;
}

function auth(token: string, extra: Record<string, string> = {}) {
  return { authorization: `Bearer ${token}`, ...extra };
}

async function upload(token: string, path: string) {
  const form = new FormData();
  form.set("file", jpeg(), "photo.jpg");
  const response = await fetch(`${API}${path}`, { method: "POST", headers: auth(token), body: form });
  const body = (await response.json()) as Record<string, unknown>;
  assert.equal(response.status, 201, JSON.stringify(body));
}

test("two people can onboard, match, read why, chat, and see mood", async () => {
  const ananya = await signup("+919800000011");
  const rohan = await signup("+919800000012");

  for (const [token, gender, showMe, name, born] of [
    [ananya, "woman", "men", "Ananya", "1998-04-12"],
    [rohan, "man", "women", "Rohan", "1996-11-02"],
  ] as const) {
    const basics = await json("/v1/me/basics", {
      method: "POST",
      headers: auth(token),
      body: JSON.stringify({ displayName: name, bornOn: born, gender, showMe, intent: "serious" }),
    });
    assert.equal(basics.status, 201, JSON.stringify(basics.body));
    const birth = await json("/v1/me/birth", {
      method: "POST",
      headers: auth(token),
      body: JSON.stringify({
        time: gender === "woman" ? "06:40" : "22:10",
        timePrecision: "exact",
        latitude: 12.9716,
        longitude: 77.5946,
        timezone: "Asia/Kolkata",
        placeLabel: "Bengaluru, Karnataka",
      }),
    });
    assert.equal(birth.status, 201, JSON.stringify(birth.body));
    assert.equal(typeof (birth.body as { vibeTag?: string }).vibeTag, "string");
    for (let index = 0; index < 3; index += 1) await upload(token, "/v1/me/photos");
    await upload(token, "/v1/me/verification");
    const prompts = await json("/v1/me/prompts", {
      method: "PUT",
      headers: auth(token),
      body: JSON.stringify({
        prompts: [
          { key: "sunday", answer: "A slow breakfast and a long walk" },
          { key: "green", answer: "They listen before they answer" },
          { key: "vibe", answer: "It is close, with one important exception" },
        ],
      }),
    });
    assert.equal(prompts.status, 200, JSON.stringify(prompts.body));
    await json("/v1/me/lifestyle", {
      method: "POST",
      headers: auth(token),
      body: JSON.stringify({ heightCm: 170, work: "Designer", languages: ["English", "Kannada"], diet: "vegetarian" }),
    });
    await json("/v1/me/preferences", {
      method: "POST",
      headers: auth(token),
      body: JSON.stringify({
        astrologyWeight: "balanced",
        ageMin: 21,
        ageMax: 40,
        maxDistanceKm: 50,
        city: { label: "Bengaluru", latitude: 12.9716, longitude: 77.5946, timezone: "Asia/Kolkata" },
      }),
    });
    const active = await json("/v1/me/activate", { method: "POST", headers: auth(token) });
    assert.equal(active.status, 201, JSON.stringify(active.body));
  }

  const picks = await json("/v1/picks", { headers: auth(rohan) });
  assert.equal(picks.status, 200, JSON.stringify(picks.body));
  const cards = (picks.body as { cards: Array<{ id: string; headline: string | null; cosmic: number | null }> }).cards;
  assert.ok(cards.some((card) => card.cosmic != null && card.headline && !/nakshatra|koota|manglik/i.test(card.headline)));

  const liked = await json("/v1/picks/" + (await idOf(ananya)) + "/like", {
    method: "POST",
    headers: auth(rohan),
    body: JSON.stringify({ note: "Your Sunday sounds like mine" }),
  });
  assert.equal(liked.body.matched, false);
  const back = await json("/v1/picks/" + (await idOf(rohan)) + "/like", { method: "POST", headers: auth(ananya), body: "{}" });
  assert.equal(back.body.matched, true);
  const matchId = back.body.matchId as string;

  const why = await json(`/v1/matches/${matchId}/why`, { headers: auth(ananya) });
  assert.equal(why.status, 200, JSON.stringify(why.body));
  assert.equal(typeof why.body.cosmic, "number");
  assert.equal(why.body.manglikLine, null);

  const message = await json(`/v1/matches/${matchId}/messages`, {
    method: "POST",
    headers: auth(ananya),
    body: JSON.stringify({ body: "Who is calmer when plans change?" }),
  });
  assert.equal(message.status, 201, JSON.stringify(message.body));
  const scam = await json(`/v1/matches/${matchId}/messages`, {
    method: "POST",
    headers: auth(rohan),
    body: JSON.stringify({ body: "send me money on upi" }),
  });
  assert.equal(scam.status, 400);

  const mood = await json("/v1/mood", { headers: auth(ananya) });
  assert.equal(mood.status, 200, JSON.stringify(mood.body));
  assert.equal(typeof mood.body.title, "string");
  const story = await json(`/v1/matches/${matchId}/story`, { headers: auth(rohan) });
  assert.equal((story.body.cards as unknown[]).length, 3);
  const dates = await json(`/v1/matches/${matchId}/dates`, { headers: auth(rohan) });
  assert.equal((dates.body.ideas as unknown[]).length, 3);
});

async function idOf(token: string): Promise<string> {
  const me = await json("/v1/me", { headers: auth(token) });
  return me.body.id as string;
}

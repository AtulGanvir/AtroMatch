import assert from "node:assert/strict";
import test from "node:test";
import { imageKind, Msg91Sender, TwilioSender } from "./providers";

test("image magic bytes distinguish jpeg and png", () => {
  assert.equal(imageKind(Buffer.from([0xff, 0xd8, 0xff, 0, 0, 0, 0, 0, 0])), "image/jpeg");
  assert.equal(imageKind(Buffer.from("89504e470d0a1a0a", "hex")), "image/png");
  assert.equal(imageKind(Buffer.from("hello")), null);
});

test("MSG91 and Twilio clients call the documented endpoints", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl: typeof fetch = async (url, init) => {
    calls.push({ url: String(url), init: init ?? {} });
    return new Response("{}", { status: 200 });
  };
  await new Msg91Sender("key", "ASTRO", fetchImpl).send("+919800000001", "123456");
  await new TwilioSender("AC123", "token", "+10000000000", fetchImpl).send("+919800000001", "123456");
  assert.match(calls[0].url, /msg91\.com/);
  assert.match(String(calls[0].init.body), /123456/);
  assert.match(calls[1].url, /api\.twilio\.com\/2010-04-01\/Accounts\/AC123/);
  const auth = new Headers(calls[1].init.headers).get("authorization") ?? "";
  assert.equal(auth, `Basic ${Buffer.from("AC123:token").toString("base64")}`);
});

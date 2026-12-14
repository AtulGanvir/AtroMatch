import assert from "node:assert/strict";
import test from "node:test";
import { birthKey, decryptJson, encryptJson, verifyRazorpaySignature } from "./secrets";

test("birth data round-trips and production rejects the placeholder", () => {
  const key = birthKey(undefined, "development");
  const payload = { date: "1996-03-21", time: "09:15", placeLabel: "Bengaluru" };
  assert.deepEqual(decryptJson(encryptJson(payload, key), key), payload);
  assert.throws(() => birthKey("replace-with-32-byte-base64", "production"));
});

test("razorpay signatures use the documented hmac", () => {
  const { createHmac } = require("node:crypto") as typeof import("node:crypto");
  const signature = createHmac("sha256", "secret").update("order_1|pay_1").digest("hex");
  assert.equal(verifyRazorpaySignature("order_1", "pay_1", signature, "secret"), true);
  assert.equal(verifyRazorpaySignature("order_1", "pay_1", signature, "other"), false);
});

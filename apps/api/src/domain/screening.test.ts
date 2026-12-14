import assert from "node:assert/strict";
import test from "node:test";
import { screenMessage } from "./screening";

test("blocks payment asks and phone numbers", () => {
  assert.equal(screenMessage("send me money on upi").ok, false);
  assert.equal(screenMessage("my number is +91 98000 00001").code, "phone");
  assert.equal(screenMessage("Coffee this week?").ok, true);
});

test("blocks slurs and empty text", () => {
  assert.equal(screenMessage("   ").ok, false);
  assert.equal(screenMessage("you bitch").code, "abuse");
});

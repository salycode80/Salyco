import test from "node:test";
import assert from "node:assert/strict";
import { formatPersianPrice } from "./persian.js";

test("missing or invalid prices never appear as a zero-price offer", () => {
  for (const value of [null, undefined, "", " ", "invalid", NaN, Infinity, -1, false]) {
    assert.equal(formatPersianPrice(value), "قیمت نامشخص", String(value));
  }
});

test("real zero and decimal-string prices retain Persian formatting", () => {
  assert.equal(formatPersianPrice(0), "۰");
  assert.equal(formatPersianPrice("1234000.00"), "۱,۲۳۴,۰۰۰");
});

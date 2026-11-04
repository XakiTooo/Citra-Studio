import { test } from "node:test";
import assert from "node:assert/strict";
import { histogram } from "../src/processing/histogram.ts";
test("histogram counts RGB independently and uses a shared channel maximum", () => {
  const result = histogram(
    new Uint8ClampedArray([20, 40, 60, 255, 20, 50, 70, 255]),
  );
  assert.equal(result.channels[0][20], 2);
  assert.equal(result.channels[1][40], 1);
  assert.equal(result.channels[1][50], 1);
  assert.equal(result.max, 2);
  assert.equal(result.sampleCount, 2);
});
test("live sampling is bounded while final statistics can count every pixel", () => {
  const data = new Uint8ClampedArray(100000 * 4);
  const sampled = histogram(data),
    exact = histogram(data, Infinity);
  assert.ok(sampled.sampleCount <= 65536);
  assert.equal(exact.sampleCount, 100000);
  assert.equal(exact.channels[0][0], 100000);
});

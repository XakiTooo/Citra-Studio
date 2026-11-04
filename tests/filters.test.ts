import { test } from "node:test";
import assert from "node:assert/strict";
import { apply as brightness } from "../src/filters/brightness.ts";
import { apply as negative } from "../src/filters/negative.ts";
import { apply as grayscale } from "../src/filters/grayscale.ts";
import { apply as threshold } from "../src/filters/threshold.ts";
import { apply as gaussian } from "../src/filters/gaussian.ts";
import { apply as median } from "../src/filters/median.ts";
import { apply as sharpen } from "../src/filters/sharpen.ts";
import { apply as sobel } from "../src/filters/sobel.ts";
import { apply as equalize } from "../src/filters/equalize.ts";
const pixel = {
  width: 1,
  height: 1,
  data: new Uint8ClampedArray([20, 100, 240, 123]),
};
test("negative inverts RGB, preserves alpha and input", () => {
  assert.deepEqual([...negative(pixel, 100).data], [235, 155, 15, 123]);
  assert.deepEqual([...pixel.data], [20, 100, 240, 123]);
});
test("grayscale uses luminance weights", () =>
  assert.deepEqual([...grayscale(pixel, 100).data], [92, 92, 92, 123]));
test("threshold has inclusive boundary", () => {
  const p = { ...pixel, data: new Uint8ClampedArray([128, 128, 128, 255]) };
  assert.equal(threshold(p, 128).data[0], 255);
  assert.equal(threshold(p, 129).data[0], 0);
});
test("spatial filters handle a single pixel with clamped borders", () => {
  assert.deepEqual([...gaussian(pixel, 1).data], [...pixel.data]);
  assert.deepEqual([...median(pixel, 1).data], [...pixel.data]);
  assert.deepEqual([...sharpen(pixel, 50).data], [...pixel.data]);
  assert.deepEqual([...sobel(pixel, 0).data], [0, 0, 0, 123]);
});
test("equalization leaves uniform images intact", () =>
  assert.deepEqual([...equalize(pixel, 100).data], [...pixel.data]));
test("median removes isolated impulse", () => {
  const p = { width: 3, height: 3, data: new Uint8ClampedArray(36) };
  for (let i = 0; i < 36; i += 4) p.data[i + 3] = 255;
  p.data[16] = p.data[17] = p.data[18] = 255;
  assert.equal(median(p, 1).data[16], 0);
});
test("filter order changes result and recomputes from source", () => {
  assert.notDeepEqual(
    [...brightness(negative(pixel, 100), 20).data],
    [...negative(brightness(pixel, 20), 100).data],
  );
  assert.deepEqual(
    [...negative(negative(pixel, 100), 100).data],
    [...pixel.data],
  );
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, controls } from "../src/filters/tune.ts";
const image = {
  width: 2,
  height: 1,
  data: new Uint8ClampedArray([30, 90, 150, 123, 80, 110, 180, 255]),
};
test("Poles Gambar starts with neutral controls and preserves pixels and alpha", () => {
  assert.ok(controls.every((c) => c.initial === 0));
  assert.deepEqual([...apply(image, 0).data], [...image.data]);
});
test("multiple tone controls combine in a single method and preserve source", () => {
  const result = apply(image, 0, { brightness: 10, contrast: 20 });
  const factor = 1.2 ** 2;
  assert.equal(result.data[0], Math.round((30 + 25.5 - 128) * factor + 128));
  assert.equal(result.data[3], 123);
  assert.equal(image.data[0], 30);
  assert.notDeepEqual(
    [...result.data],
    [...apply(image, 0, { brightness: 10 }).data],
  );
});
test("saturation at minus 100 produces equal RGB channels", () => {
  const data = apply(image, 0, { saturation: -100 }).data;
  assert.equal(data[0], data[1]);
  assert.equal(data[1], data[2]);
});
test("warmth raises red and lowers blue, and shadows affect darker pixels more", () => {
  const warm = apply(image, 0, { warmth: 20 }).data;
  assert.equal(warm[0], 42);
  assert.equal(warm[2], 138);
  const gray = {
    width: 2,
    height: 1,
    data: new Uint8ClampedArray([30, 30, 30, 255, 200, 200, 200, 255]),
  };
  const shadows = apply(gray, 0, { shadows: 50 }).data;
  assert.ok(shadows[0] - 30 > shadows[4] - 200);
});

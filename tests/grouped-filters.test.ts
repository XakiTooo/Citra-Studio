import { test } from "node:test";
import assert from "node:assert/strict";
import { apply as box } from "../src/filters/box.ts";
import { apply as prewitt } from "../src/filters/prewitt.ts";
import { apply as laplacian } from "../src/filters/laplacian.ts";
import {
  filterGroups,
  groupFor,
  displayValue,
} from "../src/data/filterGroups.ts";
function grayImage(values: number[], width: number) {
  const data = new Uint8ClampedArray(values.length * 4);
  values.forEach((v, i) => data.set([v, v, v, 123], i * 4));
  return { width, height: values.length / width, data };
}
test("Box blur averages the neighborhood without mutating the input", () => {
  const p = grayImage([0, 0, 0, 0, 90, 0, 0, 0, 0], 3);
  const out = box(p, 1);
  assert.equal(out.data[16], 10);
  assert.equal(out.data[19], 123);
  assert.equal(p.data[16], 90);
});
test("Prewitt measures a known horizontal intensity ramp and thresholds its magnitude", () => {
  const p = grayImage([0, 10, 20, 0, 10, 20, 0, 10, 20], 3);
  assert.equal(prewitt(p, 0).data[16], 60);
  assert.equal(prewitt(p, 61).data[16], 0);
  assert.equal(prewitt(p, 0).data[19], 123);
});
test("Laplacian preserves signed response until absolute magnitude is calculated", () => {
  const p = grayImage([0, 0, 0, 0, 100, 0, 0, 0, 0], 3);
  assert.equal(laplacian(p, 0).data[16], 255);
  assert.equal(laplacian(p, 0).data[4], 100);
  assert.equal(laplacian(p, 101).data[4], 0);
  assert.equal(laplacian(p, 0).data[19], 123);
});
test("new spatial methods handle a single-pixel image", () => {
  const p = grayImage([80], 1);
  assert.deepEqual([...box(p, 2).data], [80, 80, 80, 123]);
  assert.deepEqual([...prewitt(p, 0).data], [0, 0, 0, 123]);
  assert.deepEqual([...laplacian(p, 0).data], [0, 0, 0, 123]);
});
test("each grouped method has its own implementation and valid initial settings", async () => {
  const ids = filterGroups.flatMap((g) => g.methods);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 13);
  for (const g of filterGroups) {
    assert.ok(g.methods.includes(g.initial));
    for (const id of g.methods) {
      assert.equal(groupFor(id).id, g.id);
      const m = await import(
        new URL(`../src/filters/${id}.ts`, import.meta.url).href
      );
      assert.equal(m.settings.id, id);
      assert.equal(typeof m.apply, "function");
      assert.ok(
        m.settings.initial >= m.settings.min &&
          m.settings.initial <= m.settings.max,
      );
    }
  }
});
test("displayed parameters reflect gamma, kernel size, and pass count", () => {
  assert.equal(displayValue("gamma", 120), "1.20");
  assert.equal(displayValue("median", 2), "5×5");
  assert.equal(displayValue("gaussian", 3), "3×");
});

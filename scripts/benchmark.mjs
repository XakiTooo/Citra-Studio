import { performance } from "node:perf_hooks";
import { apply } from "../src/filters/tune.ts";
import { mapPixels } from "../src/filters/types.ts";
const image = {
  width: 960,
  height: 600,
  data: new Uint8ClampedArray(960 * 600 * 4),
};
for (let i = 0; i < image.data.length; i++) image.data[i] = (i * 37 + 13) % 256;
const p = {
  brightness: 12,
  contrast: 17,
  saturation: 24,
  ambience: 15,
  highlights: -12,
  shadows: 25,
  warmth: 8,
};
function reference() {
  const factor = ((100 + p.contrast) / 100) ** 2;
  return mapPixels(image, (r, g, b) => {
    let channels = [r, g, b].map(
      (c) => (c + p.brightness * 2.55 - 128) * factor + 128,
    );
    const y =
      (0.299 * channels[0] + 0.587 * channels[1] + 0.114 * channels[2]) / 255;
    const tone =
      p.ambience * 0.6 * (0.5 - y) +
      p.shadows * 0.9 * Math.pow(1 - Math.max(0, Math.min(1, y)), 2) +
      p.highlights * 0.9 * Math.pow(Math.max(0, Math.min(1, y)), 2);
    channels = channels.map((c) => c + tone);
    channels[0] += p.warmth * 0.6;
    channels[2] -= p.warmth * 0.6;
    const l = 0.299 * channels[0] + 0.587 * channels[1] + 0.114 * channels[2];
    return channels.map((c) => l + (c - l) * (1 + p.saturation / 100));
  });
}
function measure(fn) {
  fn();
  const start = performance.now();
  for (let i = 0; i < 3; i++) fn();
  return (performance.now() - start) / 3;
}
const before = measure(reference),
  after = measure(() => apply(image, 0, p));
console.log(
  JSON.stringify(
    {
      resolution: "960x600",
      baselineMs: +before.toFixed(1),
      optimizedMs: +after.toFixed(1),
      speedup: +(before / after).toFixed(2),
    },
    null,
    2,
  ),
);

const expected = reference().data,
  actual = apply(image, 0, p).data;
let maxDifference = 0;
for (let i = 0; i < actual.length; i++)
  maxDifference = Math.max(maxDifference, Math.abs(actual[i] - expected[i]));
if (maxDifference > 1)
  throw Error(`Hasil berbeda ${maxDifference} tingkat intensitas`);
console.log(`Maximum pixel difference: ${maxDifference}`);

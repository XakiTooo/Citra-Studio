import { type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  const histogram = new Uint32Array(256);
  const { data } = image;
  const luminance = (i: number) =>
    Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  for (let i = 0; i < data.length; i += 4) histogram[luminance(i)]++;
  const count = data.length / 4;
  let sum = 0,
    minimum = 0;
  const cdf = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    sum += histogram[i];
    cdf[i] = sum;
    if (!minimum && sum) minimum = sum;
  }
  if (count === minimum) return { ...image, data: new Uint8ClampedArray(data) };
  const out = new Uint8ClampedArray(data);
  for (let i = 0; i < data.length; i += 4) {
    const y = luminance(i);
    const target = ((cdf[y] - minimum) / (count - minimum)) * 255;
    const delta = ((target - y) * value) / 100;
    for (let c = 0; c < 3; c++) out[i + c] = data[i + c] + delta;
  }
  return { ...image, data: out };
}
export const settings = {
  id: "equalize",
  name: "Histogram equalization",
  description:
    "Meratakan distribusi luminance menggunakan cumulative distribution function.",
  min: 0,
  max: 100,
  initial: 100,
  unit: "%",
};

import { convolve, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  const a = value / 100;
  return convolve(image, [0, -a, 0, -a, 1 + 4 * a, -a, 0, -a, 0]);
}
export const settings = {
  id: "sharpen",
  name: "Sharpen",
  description: "Memperkuat detail dengan kernel penajaman.",
  min: 0,
  max: 100,
  initial: 35,
  unit: "%",
};

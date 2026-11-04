import { convolve, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  let out = image;
  for (let i = 0; i < value; i++)
    out = convolve(out, [1, 2, 1, 2, 4, 2, 1, 2, 1], 16);
  return out;
}
export const settings = {
  id: "gaussian",
  name: "Gaussian blur",
  description: "Menghaluskan gambar dengan konvolusi Gaussian 3×3.",
  min: 1,
  max: 5,
  initial: 1,
  unit: " pass",
};

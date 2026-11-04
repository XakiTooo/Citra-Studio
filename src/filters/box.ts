import { convolve, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  let result = image;
  // Each pass averages a 3×3 neighborhood, with clamped border pixels.
  for (let pass = 0; pass < value; pass++)
    result = convolve(result, [1, 1, 1, 1, 1, 1, 1, 1, 1], 9);
  return result;
}
export const settings = {
  id: "box",
  name: "Box blur",
  description: "Menghaluskan gambar dengan rata-rata piksel pada kernel 3×3.",
  min: 1,
  max: 5,
  initial: 1,
  unit: " pass",
};

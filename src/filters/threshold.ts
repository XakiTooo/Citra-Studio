import { mapPixels, convolve, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  return mapPixels(image, (r, g, b) => {
    const v = Math.round(0.299 * r + 0.587 * g + 0.114 * b) >= value ? 255 : 0;
    return [v, v, v];
  });
}
export const settings = {
  id: "threshold",
  name: "Threshold",
  description: "Memisahkan piksel menjadi hitam dan putih.",
  min: 0,
  max: 255,
  initial: 128,
  unit: "",
};

import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  return mapPixels(image, (r, g, b) => {
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    return [r, g, b].map((c) => y + ((c - y) * value) / 100);
  });
}
export const settings = {
  id: "saturation",
  name: "Saturation",
  description: "Mengatur kekuatan warna relatif terhadap luminance.",
  min: 0,
  max: 200,
  initial: 130,
  unit: "%",
};

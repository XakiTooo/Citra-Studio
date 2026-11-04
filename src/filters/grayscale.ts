import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  return mapPixels(image, (r, g, b) => {
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    return [r, g, b].map((c) => c + ((gray - c) * value) / 100);
  });
}
export const settings = {
  id: "grayscale",
  name: "Grayscale",
  description: "Mengubah warna menjadi luminance dengan bobot RGB.",
  min: 0,
  max: 100,
  initial: 100,
  unit: "%",
};

import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  const factor = Math.pow((100 + value) / 100, 2);
  return mapPixels(image, (r, g, b) =>
    [r, g, b].map((c) => (c - 128) * factor + 128),
  );
}
export const settings = {
  id: "contrast",
  name: "Contrast",
  description: "Mengatur jarak intensitas terhadap titik tengah.",
  min: -100,
  max: 100,
  initial: 20,
  unit: "%",
};

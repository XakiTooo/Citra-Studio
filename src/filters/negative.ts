import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  return mapPixels(image, (r, g, b) =>
    [r, g, b].map((c) => c + ((255 - 2 * c) * value) / 100),
  );
}
export const settings = {
  id: "negative",
  name: "Negative",
  description: "Membalik intensitas setiap kanal warna.",
  min: 0,
  max: 100,
  initial: 100,
  unit: "%",
};

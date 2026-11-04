import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  return mapPixels(image, (r, g, b) =>
    [r, g, b].map((c) => 255 * Math.pow(c / 255, 100 / value)),
  );
}
export const settings = {
  id: "gamma",
  name: "Gamma correction",
  description: "Koreksi intensitas nonlinier dengan fungsi pangkat.",
  min: 10,
  max: 300,
  initial: 120,
  unit: " / 100",
};

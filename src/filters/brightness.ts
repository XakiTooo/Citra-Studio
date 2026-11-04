import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  return mapPixels(image, (r, g, b) => [r, g, b].map((c) => c + value * 2.55));
}
export const settings = {
  id: "brightness",
  name: "Brightness",
  description: "Menambah atau mengurangi intensitas piksel.",
  min: -100,
  max: 100,
  initial: 15,
  unit: "%",
};

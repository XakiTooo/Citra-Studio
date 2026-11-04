import { type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  const { width, height } = image;
  const data = new Uint8ClampedArray(image.data);
  const radius = Math.round(value);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      for (let c = 0; c < 3; c++) {
        const values: number[] = [];
        for (let dy = -radius; dy <= radius; dy++)
          for (let dx = -radius; dx <= radius; dx++) {
            const px = Math.max(0, Math.min(width - 1, x + dx)),
              py = Math.max(0, Math.min(height - 1, y + dy));
            values.push(image.data[(py * width + px) * 4 + c]);
          }
        values.sort((a, b) => a - b);
        data[(y * width + x) * 4 + c] = values[Math.floor(values.length / 2)];
      }
  return { ...image, data };
}
export const settings = {
  id: "median",
  name: "Median filter",
  description: "Mengurangi noise impuls dengan median piksel tetangga.",
  min: 1,
  max: 2,
  initial: 1,
  unit: " radius",
};

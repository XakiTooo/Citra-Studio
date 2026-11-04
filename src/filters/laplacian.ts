import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  const gray = mapPixels(image, (r, g, b) => {
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    return [y, y, y];
  });
  const { width, height } = image;
  const data = new Uint8ClampedArray(image.data);
  const kernel = [0, 1, 0, 1, -4, 1, 0, 1, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const px = Math.max(0, Math.min(width - 1, x + dx)),
            py = Math.max(0, Math.min(height - 1, y + dy));
          sum +=
            gray.data[(py * width + px) * 4] * kernel[(dy + 1) * 3 + dx + 1];
        }
      // Preserve negative responses until taking the absolute magnitude.
      const magnitude = Math.abs(sum),
        response = magnitude < value ? 0 : Math.min(255, magnitude),
        i = (y * width + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = response;
    }
  return { ...image, data };
}
export const settings = {
  id: "laplacian",
  name: "Laplacian edges",
  description:
    "Mendeteksi perubahan intensitas dengan magnitudo turunan kedua (Laplacian 4-neighbor).",
  min: 0,
  max: 255,
  initial: 30,
  unit: " threshold",
};

import { mapPixels, type Pixels } from "./types.ts";
export function apply(image: Pixels, value: number): Pixels {
  const gray = mapPixels(image, (r, g, b) => {
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    return [y, y, y];
  });
  const { width, height } = image;
  const data = new Uint8ClampedArray(image.data);
  const sx = [-1, 0, 1, -2, 0, 2, -1, 0, 1],
    sy = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let gx = 0,
        gy = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const px = Math.max(0, Math.min(width - 1, x + dx)),
            py = Math.max(0, Math.min(height - 1, y + dy));
          const p = gray.data[(py * width + px) * 4],
            k = (dy + 1) * 3 + dx + 1;
          gx += p * sx[k];
          gy += p * sy[k];
        }
      const magnitude = Math.hypot(gx, gy);
      const v = magnitude < value ? 0 : Math.min(255, magnitude);
      const i = (y * width + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v;
    }
  return { ...image, data };
}
export const settings = {
  id: "sobel",
  name: "Sobel edges",
  description:
    "Mendeteksi tepi melalui magnitudo gradien horizontal dan vertikal.",
  min: 0,
  max: 255,
  initial: 60,
  unit: " threshold",
};

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
export type Method = {
  id: string;
  name: string;
  description: string;
  min: number;
  max: number;
  initial: number;
  unit: string;
  controls?: {
    id: string;
    label: string;
    min: number;
    max: number;
    initial: number;
  }[];
  apply: (
    image: Pixels,
    value: number,
    parameters?: Record<string, number>,
  ) => Pixels;
  code: string;
};
export function mapPixels(
  image: Pixels,
  fn: (r: number, g: number, b: number) => number[],
): Pixels {
  const data = new Uint8ClampedArray(image.data);
  for (let i = 0; i < data.length; i += 4) {
    const out = fn(data[i], data[i + 1], data[i + 2]);
    data[i] = out[0];
    data[i + 1] = out[1];
    data[i + 2] = out[2];
  }
  return { ...image, data };
}
export function convolve(image: Pixels, kernel: number[], divisor = 1): Pixels {
  const { width, height } = image;
  const data = new Uint8ClampedArray(image.data);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++)
          for (let kx = -1; kx <= 1; kx++) {
            const px = Math.max(0, Math.min(width - 1, x + kx)),
              py = Math.max(0, Math.min(height - 1, y + ky));
            sum +=
              image.data[(py * width + px) * 4 + c] *
              kernel[(ky + 1) * 3 + kx + 1];
          }
        data[(y * width + x) * 4 + c] = sum / divisor;
      }
  return { ...image, data };
}

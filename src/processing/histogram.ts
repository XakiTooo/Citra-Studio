export type HistogramData = {
  channels: number[][];
  max: number;
  sampleCount: number;
};
export function histogram(
  data: Uint8ClampedArray,
  maxSamples = 65536,
): HistogramData {
  const channels = Array.from({ length: 3 }, () =>
    new Array<number>(256).fill(0),
  );
  const pixels = data.length / 4,
    stride = Math.max(1, Math.ceil(pixels / maxSamples));
  let sampleCount = 0,
    max = 1;
  for (let p = 0; p < pixels; p += stride) {
    const i = p * 4;
    sampleCount++;
    for (let c = 0; c < 3; c++) {
      const bin = ++channels[c][data[i + c]];
      if (bin > max) max = bin;
    }
  }
  return { channels, max, sampleCount };
}

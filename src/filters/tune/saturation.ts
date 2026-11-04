// factor = 1 + nilaiSaturasi / 100
export function adjust(
  channel: number,
  luminance: number,
  factor: number,
): number {
  return luminance + (channel - luminance) * factor;
}

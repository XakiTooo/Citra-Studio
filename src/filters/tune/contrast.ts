// factor = ((100 + nilaiKontras) / 100) ** 2
export function adjust(channel: number, factor: number): number {
  return (channel - 128) * factor + 128;
}

// weight: merah = +1, hijau = 0, biru = -1.
export function adjust(
  channel: number,
  amount: number,
  weight: number,
): number {
  return channel + amount * 0.6 * weight;
}

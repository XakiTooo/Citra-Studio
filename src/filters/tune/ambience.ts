// luminance dinormalisasi ke rentang 0–1. Hasil adalah tambahan intensitas.
export function adjustment(luminance: number, amount: number): number {
  return amount * 0.6 * (0.5 - luminance);
}

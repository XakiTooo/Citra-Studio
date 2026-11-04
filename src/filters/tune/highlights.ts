// luminance sudah dibatasi ke 0–1; mask lebih kuat pada piksel terang.
export function adjustment(luminance: number, amount: number): number {
  return amount * 0.9 * luminance * luminance;
}

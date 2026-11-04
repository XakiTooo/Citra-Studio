// Mask lebih kuat pada piksel gelap.
export function adjustment(luminance: number, amount: number): number {
  return amount * 0.9 * (1 - luminance) * (1 - luminance);
}

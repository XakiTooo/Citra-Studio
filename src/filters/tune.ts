import { type Pixels } from "./types.ts";
import { adjust as brightness } from "./tune/brightness.ts";
import { adjust as contrast } from "./tune/contrast.ts";
import { adjust as saturation } from "./tune/saturation.ts";
import { adjustment as ambience } from "./tune/ambience.ts";
import { adjustment as highlights } from "./tune/highlights.ts";
import { adjustment as shadows } from "./tune/shadows.ts";
import { adjust as warmth } from "./tune/warmth.ts";
export const controls = [
  { id: "brightness", label: "Kecerahan", min: -100, max: 100, initial: 0 },
  { id: "contrast", label: "Kontras", min: -100, max: 100, initial: 0 },
  { id: "saturation", label: "Saturasi", min: -100, max: 100, initial: 0 },
  { id: "ambience", label: "Ambience", min: -100, max: 100, initial: 0 },
  { id: "highlights", label: "Highlights", min: -100, max: 100, initial: 0 },
  { id: "shadows", label: "Shadows", min: -100, max: 100, initial: 0 },
  { id: "warmth", label: "Warmth", min: -100, max: 100, initial: 0 },
];
export function apply(
  image: Pixels,
  _value: number,
  parameters: Record<string, number> = {},
): Pixels {
  const p = Object.fromEntries(
    controls.map((c) => [c.id, parameters[c.id] ?? c.initial]),
  );
  const contrastFactor = ((100 + p.contrast) / 100) ** 2,
    saturationFactor = 1 + p.saturation / 100;
  const data = new Uint8ClampedArray(image.data);
  for (let i = 0; i < data.length; i += 4) {
    let r = contrast(brightness(image.data[i], p.brightness), contrastFactor);
    let g = contrast(
      brightness(image.data[i + 1], p.brightness),
      contrastFactor,
    );
    let b = contrast(
      brightness(image.data[i + 2], p.brightness),
      contrastFactor,
    );
    const y = (0.299 * r + 0.587 * g + 0.114 * b) / 255,
      mask = Math.max(0, Math.min(1, y));
    const tone =
      ambience(y, p.ambience) +
      shadows(mask, p.shadows) +
      highlights(mask, p.highlights);
    r = warmth(r + tone, p.warmth, 1);
    g += tone;
    b = warmth(b + tone, p.warmth, -1);
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    data[i] = saturation(r, luminance, saturationFactor);
    data[i + 1] = saturation(g, luminance, saturationFactor);
    data[i + 2] = saturation(b, luminance, saturationFactor);
  }
  return { ...image, data };
}
export const settings = {
  id: "tune",
  name: "Poles Gambar",
  description:
    "Penyesuaian kecerahan, kontras, saturasi, ambience, highlights, shadows, dan warmth dalam satu filter. Ambience menggunakan kompresi tonal sederhana.",
  min: 0,
  max: 100,
  initial: 0,
  unit: "",
  controls,
};

export type FilterGroup = {
  id: string;
  name: string;
  methods: string[];
  initial: string;
};
export const filterGroups: FilterGroup[] = [
  {
    id: "adjustments",
    name: "Poles Gambar",
    methods: ["tune", "gamma"],
    initial: "tune",
  },
  {
    id: "color",
    name: "Warna",
    methods: ["grayscale", "negative"],
    initial: "grayscale",
  },
  {
    id: "blur",
    name: "Blur / Smoothing",
    methods: ["gaussian", "box", "median"],
    initial: "gaussian",
  },
  {
    id: "edges",
    name: "Deteksi Tepi",
    methods: ["sobel", "prewitt", "laplacian"],
    initial: "sobel",
  },
  {
    id: "threshold",
    name: "Threshold",
    methods: ["threshold"],
    initial: "threshold",
  },
  { id: "sharpen", name: "Sharpen", methods: ["sharpen"], initial: "sharpen" },
  {
    id: "histogram",
    name: "Histogram",
    methods: ["equalize"],
    initial: "equalize",
  },
];
export function groupFor(id: string) {
  return filterGroups.find((g) => g.methods.includes(id)) ?? filterGroups[0];
}
export const parameterLabels: Record<string, string> = {
  brightness: "Kecerahan",
  contrast: "Kontras",
  gamma: "Gamma",
  negative: "Intensitas",
  grayscale: "Intensitas",
  saturation: "Saturasi",
  gaussian: "Pengulangan kernel 3×3",
  box: "Pengulangan kernel 3×3",
  median: "Ukuran kernel",
  sobel: "Ambang gradien",
  prewitt: "Ambang gradien",
  laplacian: "Ambang respons",
  threshold: "Ambang intensitas",
  sharpen: "Kekuatan",
  equalize: "Intensitas",
};
export function displayValue(id: string, value: number, unit = "") {
  if (id === "gamma") return (value / 100).toFixed(2);
  if (id === "median") return `${value * 2 + 1}×${value * 2 + 1}`;
  if (id === "gaussian" || id === "box") return `${value}×`;
  if (["sobel", "prewitt", "laplacian", "threshold"].includes(id))
    return String(value);
  return `${value}${unit}`;
}

import type { Method } from "./types.ts";
const modules = import.meta.glob(["./*.ts", "!./index.ts", "!./types.ts"], {
  eager: true,
}) as Record<
  string,
  { settings?: Omit<Method, "apply" | "code">; apply: Method["apply"] }
>;
const source = import.meta.glob("./*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const order = [
  "tune",
  "negative",
  "grayscale",
  "brightness",
  "contrast",
  "gamma",
  "threshold",
  "gaussian",
  "box",
  "median",
  "sharpen",
  "sobel",
  "prewitt",
  "laplacian",
  "saturation",
  "equalize",
];
export const methods: Method[] = order.map((id) => {
  const path = `./${id}.ts`;
  return {
    ...modules[path].settings!,
    apply: modules[path].apply,
    code: source[path],
  };
});

import type { Pixels } from "../filters/types";
import { histogram } from "./histogram";
const modules = import.meta.glob(
  ["../filters/*.ts", "!../filters/index.ts", "!../filters/types.ts"],
  { eager: true },
) as Record<
  string,
  {
    settings: { id: string };
    apply: (
      p: Pixels,
      value: number,
      parameters?: Record<string, number>,
    ) => Pixels;
  }
>;
const methods = new Map(
  Object.values(modules).map((m) => [m.settings.id, m.apply]),
);
self.onmessage = (event: MessageEvent) => {
  const { buffer, width, height, steps, stats, draft, sampleHistogram } =
    event.data;
  try {
    const before: Pixels = {
      data: new Uint8ClampedArray(buffer),
      width,
      height,
    };
    let after = before;
    for (const step of steps)
      if (step.enabled) {
        const apply = methods.get(step.id);
        if (!apply) throw Error(`Metode ${step.id} tidak tersedia`);
        after = apply(after, step.value, step.parameters);
      }
    const distribution = stats
      ? {
          before: histogram(before.data, sampleHistogram ? 65536 : Infinity),
          after: histogram(after.data, sampleHistogram ? 65536 : Infinity),
        }
      : null;
    self.postMessage(
      { buffer: after.data.buffer, width, height, distribution, draft },
      { transfer: [after.data.buffer] },
    );
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};

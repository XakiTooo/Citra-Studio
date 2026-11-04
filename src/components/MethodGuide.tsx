import { useEffect, useState } from "react";
import type { Method } from "../filters/types";
import { methodGuides, tuneGuides } from "../data/codeExplanations";
import { SourceCode } from "./SourceCode";
import sharedCode from "../filters/types.ts?raw";
const sources = import.meta.glob("../filters/tune/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
export function MethodGuide({
  method,
  initialTopic = "overview",
}: {
  method: Method;
  initialTopic?: string;
}) {
  const [topic, setTopic] = useState(initialTopic);
  useEffect(() => setTopic(initialTopic), [method.id, initialTopic]);
  const specific =
    method.id === "tune" && topic !== "overview" && !!tuneGuides[topic];
  const guide = specific ? tuneGuides[topic] : methodGuides[method.id];
  const source = specific
    ? sources[`../filters/tune/${topic}.ts`]
    : method.code;
  const path = specific
    ? `src/filters/tune/${topic}.ts`
    : `src/filters/${method.id}.ts`;
  return (
    <>
      {method.controls && (
        <div
          className="code-topic-tabs"
          role="group"
          aria-label="Pilih bagian kode"
        >
          <button
            aria-pressed={topic === "overview"}
            onClick={() => setTopic("overview")}
          >
            Alur lengkap
          </button>
          {method.controls.map((control) => (
            <button
              key={control.id}
              aria-pressed={topic === control.id}
              onClick={() => setTopic(control.id)}
            >
              {control.label}
            </button>
          ))}
        </div>
      )}
      <div className="code-explanation">
        <h3>
          {specific
            ? `${method.controls?.find((c) => c.id === topic)?.label} — Cara kerja`
            : "Cara kerja"}
        </h3>
        <p>{guide?.how ?? method.description}</p>
        {guide && (
          <>
            <div className="code-formula">{guide.formula}</div>
            <h3>Contoh</h3>
            <p>{guide.example}</p>
          </>
        )}
      </div>
      <SourceCode source={source} filename={path} />
      <details>
        <summary>Helper bersama: tipe piksel dan konvolusi</summary>
        <SourceCode source={sharedCode} filename="src/filters/types.ts" />
      </details>
    </>
  );
}

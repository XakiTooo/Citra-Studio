import { useMemo, useState } from "react";
import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import { Copy, Check } from "lucide-react";
import "highlight.js/styles/github-dark.css";
hljs.registerLanguage("typescript", typescript);
export function SourceCode({
  source,
  filename,
}: {
  source: string;
  filename: string;
}) {
  const [copied, setCopied] = useState(false);
  const highlighted = useMemo(
    () =>
      hljs
        .highlight(source.trimEnd(), { language: "typescript" })
        .value.split("\n"),
    [source],
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="source-viewer">
      <div className="source-toolbar">
        <span>{filename}</span>
        <button onClick={copy} aria-label={`Salin ${filename}`}>
          {copied ? <Check size={13} /> : <Copy size={13} />}{" "}
          {copied ? "Tersalin" : "Salin"}
        </button>
      </div>
      <pre className="source-pre">
        <code className="hljs">
          {highlighted.map((line, i) => (
            <span className="code-line" key={i}>
              <span className="line-number" aria-hidden="true">
                {i + 1}
              </span>
              <span dangerouslySetInnerHTML={{ __html: line || " " }} />
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

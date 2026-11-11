import { memo, useEffect, useRef, useState } from "react";
import {
  Aperture,
  ImagePlus,
  Video,
  Camera,
  Download,
  Code2,
  Plus,
  X,
  Eye,
  EyeOff,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  Layers,
  Activity,
  GripVertical,
} from "lucide-react";
import { methods } from "./filters";
import {
  filterGroups,
  groupFor,
  parameterLabels,
  displayValue,
  type FilterGroup,
} from "./data/filterGroups";
import type { HistogramData } from "./processing/histogram";
import "./style.css";
import { DockWorkspace } from "./components/DockWorkspace";
import { MethodGuide } from "./components/MethodGuide";
import { Ribbon } from "./components/Ribbon";
import { usePointerDrag, DragGhost } from "./components/usePointerDrag";
type Step = {
  key: number;
  id: string;
  value: number;
  enabled: boolean;
  parameters?: Record<string, number>;
};
const method = (id: string) => methods.find((m) => m.id === id)!;
function Histogram({
  data,
  label,
  scale,
}: {
  data: HistogramData | null;
  label: string;
  scale: number;
}) {
  const channels =
    data?.channels ?? Array.from({ length: 3 }, () => new Array(256).fill(0));
  return (
    <div
      className="histogram"
      title="Foto final: seluruh piksel preview. Saat slider digeser dan video/kamera: histogram sampel."
    >
      <div className="hist-label">
        {label}
        <span>RGB</span>
      </div>
      <svg viewBox="0 0 256 90" role="img" aria-label={`Histogram ${label}`}>
        <path d="M0 22H256M0 44H256M0 66H256" stroke="#282d35" fill="none" />
        {channels.map((bins, c) => (
          <path
            key={c}
            d={`M0 90 ${bins.map((v, x) => `L${x} ${88 - (v / scale) * 78}`).join(" ")} L255 90Z`}
            fill={["#ef6b73", "#72d9a0", "#699df3"][c]}
            fillOpacity=".2"
            stroke={["#ef6b73", "#72d9a0", "#699df3"][c]}
            strokeWidth=".8"
          />
        ))}
      </svg>
      <div className="axis">
        <span>0</span>
        <span>128</span>
        <span>255</span>
      </div>
    </div>
  );
}
export default function App() {
  const [steps, setSteps] = useState<Step[]>([]),
    [selected, setSelected] = useState("tune"),
    [active, setActive] = useState<number | null>(null),
    [code, setCode] = useState(false),
    [view, setView] = useState("split"),
    [name, setName] = useState("Studio sample"),
    [kind, setKind] = useState("image"),
    [error, setError] = useState(""),
    [playing, setPlaying] = useState(false),
    [time, setTime] = useState(0),
    [duration, setDuration] = useState(0),
    [speed, setSpeed] = useState(1),
    [fps, setFps] = useState(0),
    [recording, setRecording] = useState(false),
    [stats, setStats] = useState<{
      before: HistogramData | null;
      after: HistogramData | null;
    }>({ before: null, after: null });
  const original = useRef<HTMLCanvasElement>(null),
    result = useRef<HTMLCanvasElement>(null),
    source = useRef<CanvasImageSource | null>(null),
    video = useRef<HTMLVideoElement | null>(null),
    stream = useRef<MediaStream | null>(null),
    url = useRef(""),
    file = useRef<HTMLInputElement>(null),
    current = useRef({ steps, kind }),
    dirty = useRef(true),
    recorder = useRef<MediaRecorder | null>(null),
    lastStats = useRef(0),
    [dimensions, setDimensions] = useState("960 × 600");
  const lastEdit = useRef(0),
    exportRequested = useRef(false);
  current.current = { steps, kind };
  const [codeTopic, setCodeTopic] = useState("overview");
  const chosen = method(selected);
  const selectedGroup = groupFor(selected);
  const rememberedMethods = useRef<Record<string, string>>({});
  const selectedStep = steps.find((s) => s.key === active);
  function release() {
    video.current?.pause();
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    video.current = null;
  }
  function demo() {
    release();
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = 600;
    const x = c.getContext("2d")!;
    const sky = x.createLinearGradient(0, 0, 0, 600);
    sky.addColorStop(0, "#b9c9d2");
    sky.addColorStop(0.6, "#e5d7bb");
    sky.addColorStop(1, "#637b75");
    x.fillStyle = sky;
    x.fillRect(0, 0, 960, 600);
    x.fillStyle = "#f5e4ba";
    x.beginPath();
    x.arc(710, 160, 54, 0, 7);
    x.fill();
    const mountain = (color: string, points: number[][]) => {
      x.fillStyle = color;
      x.beginPath();
      points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.lineTo(960, 600);
      x.lineTo(0, 600);
      x.fill();
    };
    mountain("#8b9c9c", [
      [0, 365],
      [145, 180],
      [265, 320],
      [448, 115],
      [650, 345],
      [800, 225],
      [960, 380],
    ]);
    mountain("#566f70", [
      [0, 430],
      [220, 285],
      [370, 425],
      [600, 265],
      [820, 440],
      [960, 330],
    ]);
    mountain("#304f50", [
      [0, 480],
      [160, 440],
      [340, 510],
      [540, 400],
      [760, 485],
      [960, 420],
    ]);
    x.fillStyle = "#c5b28a";
    x.beginPath();
    x.moveTo(580, 600);
    x.bezierCurveTo(380, 520, 730, 480, 540, 425);
    x.bezierCurveTo(790, 480, 480, 525, 760, 600);
    x.fill();
    for (let i = 0; i < 48; i++) {
      const px = (i * 137) % 1000,
        py = 490 + ((i * 37) % 110),
        h = 25 + ((i * 23) % 80);
      x.fillStyle = i % 2 ? "#183f40" : "#254b48";
      x.beginPath();
      x.moveTo(px, py - h);
      x.lineTo(px - 16, py);
      x.lineTo(px + 16, py);
      x.fill();
    }
    source.current = c;
    setKind("image");
    setName("Alpine study · sample");
    dirty.current = true;
  }
  useEffect(() => {
    demo();
    const worker = new Worker(
      new URL("./processing/worker.ts", import.meta.url),
      { type: "module" },
    );
    let raf = 0,
      last = performance.now(),
      frames = 0,
      busy = false,
      draftRendered = false;
    let jobSource: CanvasImageSource | null = null,
      jobSteps: Step[] = [];
    worker.onmessage = (event) => {
      busy = false;
      const message = event.data;
      if (message.error) {
        setError(message.error);
        return;
      }
      if (jobSource !== source.current) {
        dirty.current = true;
        return;
      }
      const canvas = result.current;
      if (!canvas) return;
      if (canvas.width !== message.width || canvas.height !== message.height) {
        canvas.width = message.width;
        canvas.height = message.height;
      }
      canvas
        .getContext("2d")!
        .putImageData(
          new ImageData(
            new Uint8ClampedArray(message.buffer),
            message.width,
            message.height,
          ),
          0,
          0,
        );
      setDimensions(`${message.width} × ${message.height}`);
      frames++;
      draftRendered = message.draft;
      if (message.distribution) setStats(message.distribution);
      if (
        exportRequested.current &&
        !message.draft &&
        jobSteps === current.current.steps &&
        current.current.kind === "image"
      ) {
        exportRequested.current = false;
        canvas.toBlob((blob) => blob && download(blob, "citra-result.png"));
      }
    };
    worker.onerror = () => {
      busy = false;
      setError(
        "Pemrosesan preview gagal. Muat ulang halaman untuk mencoba lagi.",
      );
    };
    const tick = (now: number) => {
      const a = original.current,
        b = result.current,
        s = source.current;
      const live = !!video.current && !video.current.paused;
      const settling =
        draftRendered &&
        now - lastEdit.current > 180 &&
        current.current.kind === "image";
      if (
        !busy &&
        a &&
        b &&
        s &&
        (dirty.current || live || settling || exportRequested.current)
      ) {
        try {
          const sw =
              video.current?.videoWidth ?? (s as HTMLCanvasElement).width,
            sh = video.current?.videoHeight ?? (s as HTMLCanvasElement).height;
          if (sw && sh) {
            const draft =
              current.current.kind === "image" &&
              now - lastEdit.current < 180 &&
              !exportRequested.current;
            const heavy = current.current.steps.some(
              (step) => step.enabled && step.id === "median",
            );
            const edge =
              current.current.kind === "image"
                ? draft
                  ? heavy
                    ? 360
                    : 640
                  : 960
                : heavy
                  ? 360
                  : 640;
            const scale = Math.min(1, edge / Math.max(sw, sh)),
              width = Math.max(1, Math.round(sw * scale)),
              height = Math.max(1, Math.round(sh * scale));
            if (a.width !== width || a.height !== height) {
              a.width = width;
              a.height = height;
            }
            const context = a.getContext("2d", { willReadFrequently: true })!;
            context.drawImage(s, 0, 0, width, height);
            const input = context.getImageData(0, 0, width, height);
            const stats = now - lastStats.current > 300 || (!draft && !live);
            if (stats) lastStats.current = now;
            jobSource = s;
            jobSteps = current.current.steps;
            busy = true;
            dirty.current = false;
            draftRendered = false;
            worker.postMessage(
              {
                buffer: input.data.buffer,
                width,
                height,
                steps: jobSteps,
                stats,
                sampleHistogram: live || draft,
                draft,
              },
              [input.data.buffer],
            );
          }
        } catch (error) {
          setError(String(error));
          busy = false;
          dirty.current = false;
        }
      }
      if (now - last > 1000) {
        setFps(frames);
        frames = 0;
        last = now;
        if (video.current) setTime(video.current.currentTime);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      worker.terminate();
      release();
    };
  }, []);
  useEffect(() => {
    dirty.current = true;
  }, [steps]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const nextKey = useRef(Date.now());
  const [dropTarget, setDropTarget] = useState<number | null>(null);
  function add(id: string, before?: number) {
    const m = method(id);
    const key = nextKey.current++;
    setSteps((s) => {
      const out = [...s];
      const at =
        before === undefined ? -1 : out.findIndex((x) => x.key === before);
      out.splice(at < 0 ? out.length : at, 0, {
        key,
        id,
        value: m.initial,
        enabled: true,
      });
      return out;
    });
    setSelected(id);
    setActive(key);
  }
  const filterDrag = usePointerDrag<{ id?: string; key?: number }>({
    onDrop: (payload, target) => {
      const before =
        target.before === undefined ? undefined : Number(target.before);
      if (payload.id) {
        add(payload.id, before);
        return;
      }
      if (payload.key === before) return;
      setSteps((s) => {
        const item = s.find((x) => x.key === payload.key);
        if (!item) return s;
        const out = s.filter((x) => x.key !== payload.key);
        const at =
          before === undefined ? -1 : out.findIndex((x) => x.key === before);
        out.splice(at < 0 ? out.length : at, 0, item);
        return out;
      });
    },
    onHover: (target) =>
      setDropTarget(
        target?.before === undefined ? null : Number(target.before),
      ),
    onEnd: () => setDropTarget(null),
  });
  function chooseGroup(group: FilterGroup) {
    setSelected(rememberedMethods.current[group.id] ?? group.initial);
    setActive(null);
  }
  function stepFor(id: string) {
    return selectedStep?.id === id
      ? selectedStep
      : [...steps].reverse().find((s) => s.id === id);
  }
  function editMethod(id: string, value: number, parameter?: string) {
    lastEdit.current = performance.now();
    const existing = stepFor(id);
    const key = existing?.key ?? nextKey.current++;
    setSteps((s) => {
      const updated: Step = existing
        ? { ...existing, enabled: true }
        : { key, id, value: method(id).initial, enabled: true };
      if (parameter)
        updated.parameters = { ...updated.parameters, [parameter]: value };
      else updated.value = value;
      return existing
        ? s.map((step) => (step.key === key ? updated : step))
        : [...s, updated];
    });
    setSelected(id);
    setActive(key);
    rememberedMethods.current[groupFor(id).id] = id;
  }
  function resetMethod(id: string) {
    const existing = stepFor(id);
    if (!existing) return;
    setSteps((current) =>
      current.map((step) =>
        step.key === existing.key
          ? { ...step, value: method(id).initial, parameters: undefined }
          : step,
      ),
    );
  }
  function toggleMethod(id: string, enabled: boolean) {
    const existing = stepFor(id);
    if (!existing) {
      if (enabled) add(id);
      return;
    }
    setSteps((s) =>
      s.map((step) =>
        step.key === existing.key ? { ...step, enabled } : step,
      ),
    );
  }
  async function loadFile(f: File) {
    if (recording) return;
    setError("");
    release();
    setName(f.name);
    if (f.type.startsWith("image/")) {
      url.current = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        source.current = img;
        setKind("image");
        dirty.current = true;
      };
      img.onerror = () =>
        setError("Gambar tidak dapat dibuka. Coba PNG atau JPEG.");
      img.src = url.current;
    } else if (f.type.startsWith("video/")) {
      url.current = URL.createObjectURL(f);
      await openVideo(url.current);
    } else setError("Pilih file gambar atau video.");
  }
  async function openVideo(src: string | MediaStream) {
    const v = document.createElement("video");
    v.playsInline = true;
    v.muted = true;
    v.loop = typeof src === "string";
    if (typeof src === "string") v.src = src;
    else v.srcObject = src;
    video.current = v;
    v.onloadedmetadata = () => {
      source.current = v;
      setKind(typeof src === "string" ? "video" : "camera");
      setDuration(Number.isFinite(v.duration) ? v.duration : 0);
      v.playbackRate = speed;
      v.play()
        .then(() => setPlaying(true))
        .catch(() => setError("Tekan Play untuk memulai video."));
      dirty.current = true;
    };
    v.onseeked = () => {
      dirty.current = true;
    };
    v.onerror = () => setError("Format video tidak didukung browser ini.");
  }
  async function camera() {
    if (recording) return;
    setError("");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      release();
      stream.current = media;
      setName("Live camera");
      await openVideo(media);
    } catch {
      setError(
        "Kamera tidak tersedia atau izin belum diberikan. Periksa izin kamera browser.",
      );
    }
  }
  function download(blob: Blob, filename: string) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  function record() {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    try {
      const canvas = result.current!;
      const capture = canvas.captureStream(30);
      const mime = [
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
      ].find((m) => MediaRecorder.isTypeSupported(m));
      if (!mime) throw Error("Perekaman WebM tidak didukung browser ini.");
      const r = new MediaRecorder(capture, { mimeType: mime });
      const chunks: BlobPart[] = [];
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onstop = () => {
        download(new Blob(chunks, { type: mime }), "citra-recording.webm");
        capture.getTracks().forEach((t) => t.stop());
        setRecording(false);
      };
      r.start();
      recorder.current = r;
      setRecording(true);
      if (video.current) {
        video.current.play();
        setPlaying(true);
      }
    } catch (e) {
      setError(String(e));
    }
  }
  function reorder(key: number, delta: number) {
    setSteps((s) => {
      const a = [...s],
        i = a.findIndex((x) => x.key === key),
        j = i + delta;
      if (j < 0 || j >= a.length) return s;
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });
  }
  return (
    <div className="app">
      <DragGhost drag={filterDrag.drag} />
      <input
        hidden
        ref={file}
        type="file"
        accept="image/*,video/*"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) loadFile(f);
          e.target.value = "";
        }}
      />
      {error && (
        <div className="error">
          {error}
          <button onClick={() => setError("")}>
            <X size={14} />
          </button>
        </div>
      )}
      <DockWorkspace
        onPreviewMount={() => {
          dirty.current = true;
        }}
        ribbon={(viewMenu) => (
          <Ribbon
            viewMenu={viewMenu}
            recording={recording}
            onOpen={() => file.current?.click()}
            onCamera={camera}
            onSample={demo}
            onExport={() => {
              if (kind === "image") {
                exportRequested.current = true;
                lastEdit.current = 0;
                dirty.current = true;
              } else record();
            }}
            exportLabel={
              kind === "image"
                ? "Export image"
                : recording
                  ? "Stop & save"
                  : "Record output"
            }
          />
        )}
        preview={
          <>
            {" "}
            <div className="preview-header">
              <div>
                <span className="dot" /> PREVIEW{" "}
                <span className="filename">{name}</span>
              </div>
              <div className="view-switch">
                {["original", "split", "result"].map((v) => (
                  <button
                    className={view === v ? "on" : ""}
                    key={v}
                    onClick={() => setView(v)}
                  >
                    {v === "split"
                      ? "Compare"
                      : v === "original"
                        ? "Original"
                        : "Result"}
                  </button>
                ))}
              </div>
            </div>
            <div
              className={`stage ${view}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files[0];
                if (f) loadFile(f);
              }}
            >
              <div className="canvas-wrap">
                <div className="canvas-item original-item">
                  <span className="image-label">ORIGINAL</span>
                  <canvas ref={original} />
                </div>
                <div className="canvas-item result-item">
                  <span className="image-label result-label">
                    RESULT <span>●</span>
                  </span>
                  <canvas ref={result} />
                </div>
              </div>
            </div>
            <div className="transport">
              {kind !== "image" ? (
                <>
                  <button
                    aria-label={playing ? "Pause" : "Play"}
                    onClick={() => {
                      const v = video.current;
                      if (v) {
                        if (v.paused) {
                          v.play();
                          setPlaying(true);
                        } else {
                          v.pause();
                          setPlaying(false);
                        }
                      }
                    }}
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                  {kind === "video" && (
                    <>
                      <span>{time.toFixed(1)}s</span>
                      <input
                        aria-label="Posisi video"
                        type="range"
                        min="0"
                        max={duration || 1}
                        step=".05"
                        value={time}
                        onChange={(e) => {
                          const t = +e.target.value;
                          if (video.current) video.current.currentTime = t;
                          setTime(t);
                          dirty.current = true;
                        }}
                      />
                      <span>{duration.toFixed(1)}s</span>
                      <select
                        aria-label="Kecepatan playback"
                        value={speed}
                        onChange={(e) => {
                          setSpeed(+e.target.value);
                          if (video.current)
                            video.current.playbackRate = +e.target.value;
                        }}
                      >
                        {[0.5, 1, 1.5, 2].map((s) => (
                          <option key={s} value={s}>
                            {s}×
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                  {recording && <span className="recording">● RECORDING</span>}
                </>
              ) : (
                <>
                  <ImagePlus size={14} />
                  <span>STILL IMAGE</span>
                </>
              )}
              <span className="transport-right">
                {dimensions} <span>•</span>{" "}
                {kind === "image" ? "PNG / RGB" : `${fps} FPS`}
              </span>
            </div>{" "}
          </>
        }
        panels={{
          library: (
            <>
              <div className="library-summary">
                {filterGroups.length} kategori
              </div>
              <div className="method-list grouped-methods">
                {filterGroups.map((group, i) => {
                  const id =
                    rememberedMethods.current[group.id] ?? group.initial;
                  return (
                    <div
                      className={`filter-group ${selectedGroup.id === group.id ? "selected" : ""}`}
                      key={group.id}
                    >
                      <button
                        className="group-select"
                        draggable={false}
                        onPointerDown={(e) =>
                          filterDrag.begin(e, { id }, group.name, "filter")
                        }
                        onClick={() => chooseGroup(group)}
                        title="Seret ke Filter Flow"
                      >
                        <span className="method-number">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="group-name">{group.name}</span>
                      </button>
                      <button
                        className="group-add"
                        aria-label={`Tambahkan ${group.name}`}
                        onClick={() => add(id)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          ),
          inspector: (
            <section className="settings category-settings">
              <h2>{selectedGroup.name}</h2>
              {selectedGroup.methods.map((id) => {
                const m = method(id),
                  step = stepFor(id),
                  enabled = !!step?.enabled;
                const controls = m.controls ?? [
                  {
                    id: "value",
                    label: parameterLabels[id] ?? m.name,
                    min: m.min,
                    max: m.max,
                    initial: m.initial,
                  },
                ];
                return (
                  <section
                    className={`method-settings ${enabled ? "method-enabled" : ""}`}
                    key={id}
                  >
                    <div className="method-settings-header">
                      <label>
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) => toggleMethod(id, e.target.checked)}
                        />
                        {m.name}
                      </label>
                      <button
                        aria-label={`Reset pengaturan ${m.name}`}
                        disabled={
                          !step ||
                          (step.value === m.initial &&
                            !m.controls?.some(
                              (control) =>
                                (step.parameters?.[control.id] ??
                                  control.initial) !== control.initial,
                            ))
                        }
                        onClick={() => resetMethod(id)}
                      >
                        <RotateCcw size={13} /> Reset
                      </button>
                      <button
                        aria-label={`Lihat kode ${m.name}`}
                        className="explain-button"
                        title="Kode dan penjelasan"
                        onClick={() => {
                          setSelected(id);
                          setCodeTopic("overview");
                          setCode(true);
                        }}
                      >
                        <Code2 size={14} /> Kode & penjelasan
                      </button>
                    </div>
                    {controls.map((control) => {
                      const v = m.controls
                        ? (step?.parameters?.[control.id] ?? control.initial)
                        : (step?.value ?? m.initial);
                      const inputId = `control-${id}-${control.id}`;
                      return (
                        <div className="listed-control" key={control.id}>
                          <div className="slider-label">
                            <label htmlFor={inputId}>{control.label}</label>
                            {m.controls && (
                              <button
                                className="control-code"
                                aria-label={`Kode ${control.label}`}
                                onClick={() => {
                                  setSelected(id);
                                  setCodeTopic(control.id);
                                  setCode(true);
                                }}
                              >
                                Kode
                              </button>
                            )}
                            <output>
                              {m.controls
                                ? String(v)
                                : displayValue(id, v, m.unit)}
                            </output>
                          </div>
                          <input
                            id={inputId}
                            type="range"
                            min={control.min}
                            max={control.max}
                            value={v}
                            onChange={(e) =>
                              editMethod(
                                id,
                                +e.target.value,
                                m.controls ? control.id : undefined,
                              )
                            }
                          />
                        </div>
                      );
                    })}
                  </section>
                );
              })}
            </section>
          ),
          histogram: (
            <>
              <section className="histograms">
                <div className="legend">
                  <span className="red">● R</span>
                  <span className="green">● G</span>
                  <span className="blue">● B</span>
                </div>
                <HistogramPair before={stats.before} after={stats.after} />
              </section>
            </>
          ),
          flow: (
            <>
              <section className="flow-panel">
                <div className="flow-actions">
                  <span>{steps.length} filters</span>
                  <button
                    className="reset"
                    onClick={() => {
                      setSteps([]);
                      setActive(null);
                    }}
                  >
                    <RotateCcw size={12} />
                    Reset
                  </button>
                </div>
                <div className="flow" data-drop-filter="true">
                  <div className="flow-source">
                    <ImagePlus size={20} />
                    <span>Original</span>
                    <small>SOURCE</small>
                  </div>
                  <span className="arrow">→</span>
                  {steps.map((s, i) => (
                    <div
                      className={`flow-pair ${dropTarget === s.key ? "filter-drop-before" : ""}`}
                      key={s.key}
                      data-drop-filter-before={s.key}
                    >
                      <div
                        className={`flow-card ${active === s.key ? "active" : ""} ${!s.enabled ? "disabled" : ""}`}
                        draggable={false}
                        onPointerDown={(e) =>
                          filterDrag.begin(
                            e,
                            { key: s.key },
                            method(s.id).name,
                            "filter",
                            true,
                          )
                        }
                        onClick={() => {
                          setActive(s.key);
                          setSelected(s.id);
                        }}
                      >
                        <div className="flow-card-top">
                          <span>
                            <GripVertical size={12} />
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <button
                              aria-label="Toggle filter"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSteps((a) =>
                                  a.map((x) =>
                                    x.key === s.key
                                      ? { ...x, enabled: !x.enabled }
                                      : x,
                                  ),
                                );
                              }}
                            >
                              {s.enabled ? (
                                <Eye size={13} />
                              ) : (
                                <EyeOff size={13} />
                              )}
                            </button>
                            <button
                              aria-label="Hapus filter"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSteps((a) =>
                                  a.filter((x) => x.key !== s.key),
                                );
                                if (active === s.key) setActive(null);
                              }}
                            >
                              <X size={13} />
                            </button>
                          </div>
                        </div>
                        <strong>{method(s.id).name}</strong>
                        <div className="flow-card-bottom">
                          <small>
                            {method(s.id).controls
                              ? `${Object.values(s.parameters ?? {}).filter((v) => v !== 0).length} penyesuaian`
                              : displayValue(s.id, s.value, method(s.id).unit)}
                          </small>
                          <div className="flow-reorder">
                            <button
                              disabled={i === 0}
                              aria-label="Pindah satu posisi lebih awal"
                              onClick={(e) => {
                                e.stopPropagation();
                                reorder(s.key, -1);
                              }}
                            >
                              <ChevronLeft size={13} />
                            </button>
                            <button
                              disabled={i === steps.length - 1}
                              aria-label="Pindah satu posisi lebih akhir"
                              onClick={(e) => {
                                e.stopPropagation();
                                reorder(s.key, 1);
                              }}
                            >
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                      <span className="arrow">→</span>
                    </div>
                  ))}
                  <button className="add-flow" onClick={() => add(selected)}>
                    <Plus size={19} />
                    <span>Add {chosen.name}</span>
                  </button>
                </div>
              </section>
            </>
          ),
        }}
      />
      <footer>
        <span>{steps.filter((s) => s.enabled).length} filters enabled</span>
      </footer>
      {code && (
        <div className="modal-backdrop" onClick={() => setCode(false)}>
          <section
            className="code-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Kode metode"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="panel-title">
              <Code2 size={16} />
              {chosen.name}
              <button onClick={() => setCode(false)} aria-label="Tutup kode">
                <X size={18} />
              </button>
            </div>
            <MethodGuide method={chosen} initialTopic={codeTopic} />
          </section>
        </div>
      )}
    </div>
  );
}
const HistogramPair = memo(function HistogramPair({
  before,
  after,
}: {
  before: HistogramData | null;
  after: HistogramData | null;
}) {
  const scale = Math.max(1, before?.max ?? 1, after?.max ?? 1);
  return (
    <>
      <Histogram data={before} label="01 / ORIGINAL" scale={scale} />
      <Histogram data={after} label="02 / RESULT" scale={scale} />
    </>
  );
});

import { useEffect, useRef, useState, type PointerEvent } from "react";
export type DropTarget = { zone?: string; before?: string };
type DragState<T> = { payload: T; label: string; x: number; y: number };
export function usePointerDrag<T>(options: {
  onDrop: (payload: T, target: DropTarget) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onHover?: (target: DropTarget | null) => void;
}) {
  const callbacks = useRef(options);
  callbacks.current = options;
  const cleanup = useRef<(() => void) | null>(null);
  const [drag, setDrag] = useState<DragState<T> | null>(null);
  useEffect(() => () => cleanup.current?.(), []);
  function begin(
    e: PointerEvent,
    payload: T,
    label: string,
    kind: "panel" | "filter",
    ignoreControls = false,
  ) {
    if (
      e.button !== 0 ||
      (ignoreControls && (e.target as Element).closest("button,select,input"))
    )
      return;
    cleanup.current?.();
    const x = e.clientX,
      y = e.clientY;
    let started = false;
    const target = (px: number, py: number): DropTarget | null => {
      const element = document.elementFromPoint(px, py);
      if (kind === "panel") {
        const zone = element?.closest<HTMLElement>("[data-drop-panel-zone]")
          ?.dataset.dropPanelZone;
        if (!zone) return null;
        return {
          zone,
          before: element?.closest<HTMLElement>("[data-drop-panel-before]")
            ?.dataset.dropPanelBefore,
        };
      }
      if (!element?.closest("[data-drop-filter]")) return null;
      return {
        before: element.closest<HTMLElement>("[data-drop-filter-before]")
          ?.dataset.dropFilterBefore,
      };
    };
    const move = (ev: globalThis.PointerEvent) => {
      if (!started && Math.hypot(ev.clientX - x, ev.clientY - y) < 6) return;
      if (!started) {
        started = true;
        callbacks.current.onStart?.();
        document.body.classList.add("dragging-item");
      }
      ev.preventDefault();
      setDrag({ payload, label, x: ev.clientX, y: ev.clientY });
      callbacks.current.onHover?.(target(ev.clientX, ev.clientY));
    };
    const finish = () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", cancel);
      document.removeEventListener("keydown", escape);
      document.body.classList.remove("dragging-item");
      setDrag(null);
      callbacks.current.onEnd?.();
      cleanup.current = null;
    };
    const cancel = () => finish();
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    const up = (ev: globalThis.PointerEvent) => {
      if (started) {
        const destination = target(ev.clientX, ev.clientY);
        if (destination) callbacks.current.onDrop(payload, destination);
        // A completed drag must not also activate the source card's click action.
        const suppress = (click: MouseEvent) => {
          click.preventDefault();
          click.stopImmediatePropagation();
        };
        document.addEventListener("click", suppress, true);
        setTimeout(
          () => document.removeEventListener("click", suppress, true),
          0,
        );
      }
      finish();
    };
    cleanup.current = finish;
    document.addEventListener("pointermove", move, { passive: false });
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", cancel);
    document.addEventListener("keydown", escape);
  }
  return { drag, begin };
}
export function DragGhost({ drag }: { drag: DragState<unknown> | null }) {
  return drag ? (
    <div className="drag-ghost" style={{ left: drag.x + 12, top: drag.y + 12 }}>
      {drag.label}
    </div>
  ) : null;
}

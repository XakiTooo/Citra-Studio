import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Aperture,
  ImagePlus,
  Camera,
  Image,
  Download,
  ChevronDown,
} from "lucide-react";
import "./ribbon.css";
export function Ribbon({
  viewMenu,
  recording,
  onOpen,
  onCamera,
  onSample,
  onExport,
  exportLabel,
}: {
  viewMenu: ReactNode;
  recording: boolean;
  onOpen: () => void;
  onCamera: () => void;
  onSample: () => void;
  onExport: () => void;
  exportLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const fileMenu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!fileMenu.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  const run = (action: () => void) => {
    setOpen(false);
    action();
  };
  return (
    <header className="ribbon">
      <div className="ribbon-brand">
        <Aperture size={22} />
        <span>Citra Studio</span>
      </div>
      <nav aria-label="Menu aplikasi">
        <div
          className="file-menu"
          ref={fileMenu}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              trigger.current?.focus();
            }
          }}
        >
          <button
            ref={trigger}
            className={open ? "ribbon-menu-button on" : "ribbon-menu-button"}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
                requestAnimationFrame(() =>
                  fileMenu.current
                    ?.querySelector<HTMLButtonElement>(
                      '[role="menuitem"]:not(:disabled)',
                    )
                    ?.focus(),
                );
              }
            }}
          >
            File
            <ChevronDown size={11} />
          </button>
          {open && (
            <div
              className="file-dropdown"
              role="menu"
              aria-label="File"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setOpen(false);
                  trigger.current?.focus();
                }
                if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
                  e.preventDefault();
                  const items = Array.from(
                    e.currentTarget.querySelectorAll<HTMLButtonElement>(
                      '[role="menuitem"]:not(:disabled)',
                    ),
                  );
                  const at = items.indexOf(
                    document.activeElement as HTMLButtonElement,
                  );
                  items[
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? items.length - 1
                        : (at +
                            (e.key === "ArrowDown" ? 1 : -1) +
                            items.length) %
                          items.length
                  ]?.focus();
                }
              }}
            >
              <button
                role="menuitem"
                disabled={recording}
                onClick={() => run(onOpen)}
              >
                <ImagePlus size={15} />
                Open media…
              </button>
              <button
                role="menuitem"
                disabled={recording}
                onClick={() => run(onCamera)}
              >
                <Camera size={15} />
                Camera
              </button>
              <button
                role="menuitem"
                disabled={recording}
                onClick={() => run(onSample)}
              >
                <Image size={15} />
                Sample
              </button>
            </div>
          )}
        </div>
        {viewMenu}
      </nav>
      <button className="ribbon-export" onClick={onExport}>
        <Download size={14} />
        {exportLabel}
      </button>
    </header>
  );
}

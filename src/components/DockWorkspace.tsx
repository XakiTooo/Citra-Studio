import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DockviewReact,
  themeDark,
  type DockviewApi,
  type DockviewReadyEvent,
  type IDockviewPanelProps,
  type IDockviewHeaderActionsProps,
  type IDockviewPanelHeaderProps,
} from "dockview-react";
import {
  PanelsTopLeft,
  RotateCcw,
  Lock,
  Unlock,
  PanelsLeftBottom,
  PanelRightClose,
  X,
} from "lucide-react";
import "dockview-react/dist/styles/dockview.css";
import "./workspace.css";
import "./desktop.css";
type PanelId = "library" | "inspector" | "histogram" | "flow";
const ids: PanelId[] = ["library", "inspector", "histogram", "flow"];
const titles: Record<string, string> = {
  preview: "Document",
  library: "Filters",
  inspector: "Properties",
  histogram: "Histogram",
  flow: "Filter Flow",
};
function createStore(nodes: Record<string, ReactNode>) {
  const listeners = new Set<() => void>();
  return {
    nodes,
    invalidate: () => {},
    locked: false,
    subscribe: (callback: () => void) => {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },
    notify: () => listeners.forEach((fn) => fn()),
  };
}
type Store = ReturnType<typeof createStore>;
function Panel({ api, store }: IDockviewPanelProps & { store: Store }) {
  useEffect(() => {
    if (api.id === "preview") store.invalidate();
  }, [api.id, store]);
  const node = useSyncExternalStore(store.subscribe, () => store.nodes[api.id]);
  return (
    <div className={`studio-panel studio-panel-${api.id}`} data-panel={api.id}>
      {node}
    </div>
  );
}
function Tab({
  api,
  containerApi,
  store,
}: IDockviewPanelHeaderProps & { store: Store }) {
  const locked = useSyncExternalStore(store.subscribe, () => store.locked);
  return (
    <div
      className="studio-tab"
      onDoubleClick={() => {
        const panel = containerApi.getPanel(api.id);
        if (panel && api.id !== "preview" && !locked)
          containerApi.addFloatingGroup(panel, {
            width: 350,
            height: 420,
            x: 80,
            y: 80,
          });
      }}
    >
      <span>{api.title}</span>
      {api.id !== "preview" && (
        <button
          title="Sembunyikan panel"
          aria-label={`Sembunyikan ${api.title}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            api.close();
          }}
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}
function HeaderActions({
  containerApi,
  activePanel,
  group,
  store,
}: IDockviewHeaderActionsProps & { store: Store }) {
  const locked = useSyncExternalStore(store.subscribe, () => store.locked);
  if (!activePanel || activePanel.id === "preview") return null;
  const floating = group.api.location.type === "floating";
  return (
    <div className="studio-header-actions">
      <button
        disabled={locked}
        aria-label={floating ? "Dock panel" : "Float panel"}
        title={
          floating ? "Tempel kembali" : "Lepas panel (atau double-click judul)"
        }
        onClick={() => {
          if (floating) {
            const preview = containerApi.getPanel("preview");
            if (preview)
              activePanel.api.moveTo({
                group: preview.group,
                position: "right",
              });
          } else
            containerApi.addFloatingGroup(activePanel, {
              width: 350,
              height: 420,
              x: 80,
              y: 80,
            });
        }}
      >
        {floating ? (
          <PanelRightClose size={13} />
        ) : (
          <PanelsLeftBottom size={13} />
        )}
      </button>
    </div>
  );
}
const theme = {
  ...themeDark,
  name: "citra-desktop",
  className: "dockview-theme-dark citra-desktop",
  gap: 4,
};
const storage = "citra-dock-layout-v2";
export function DockWorkspace({
  preview,
  panels,
  ribbon,
  onPreviewMount,
}: {
  preview: ReactNode;
  panels: Record<PanelId, ReactNode>;
  ribbon: (viewMenu: ReactNode) => ReactNode;
  onPreviewMount: () => void;
}) {
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const api = useRef<DockviewApi | null>(null),
    dispose = useRef<(() => void) | null>(null),
    menuRef = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false),
    [locked, setLocked] = useState(false),
    [visible, setVisible] = useState<string[]>(ids);
  const [store] = useState(() => createStore({ preview, ...panels }));
  store.invalidate = onPreviewMount;
  const components = useMemo(
    () => ({
      content: (props: IDockviewPanelProps) => (
        <Panel {...props} store={store} />
      ),
    }),
    [store],
  );
  const tab = useMemo(
    () => (props: IDockviewPanelHeaderProps) => (
      <Tab {...props} store={store} />
    ),
    [store],
  );
  const header = useMemo(
    () => (props: IDockviewHeaderActionsProps) => (
      <HeaderActions {...props} store={store} />
    ),
    [store],
  );
  useEffect(() => {
    store.nodes = { preview, ...panels };
    store.locked = locked;
    store.notify();
  }, [preview, panels, locked, store]);
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
      dispose.current?.();
    };
  }, []);
  useEffect(() => {
    api.current?.updateOptions({ disableDnd: locked, locked });
  }, [locked]);
  function add(id: PanelId) {
    const dock = api.current;
    if (!dock || dock.getPanel(id)) return;
    const ref =
      dock.getPanel(id === "histogram" ? "inspector" : "preview") ??
      dock.getPanel("preview");
    dock.addPanel({
      id,
      title: titles[id],
      component: "content",
      renderer: "always",
      minimumWidth: id === "flow" ? 220 : 170,
      minimumHeight: 100,
      position: ref
        ? {
            referencePanel: ref,
            direction:
              id === "library"
                ? "left"
                : id === "flow" || id === "histogram"
                  ? "below"
                  : "right",
          }
        : undefined,
      initialWidth: id === "library" ? 220 : 300,
      initialHeight: id === "flow" ? 210 : 240,
    });
  }
  function reset() {
    const dock = api.current;
    if (!dock) return;
    dock.clear();
    dock.addPanel({
      id: "preview",
      title: titles.preview,
      component: "content",
      renderer: "always",
      minimumWidth: 250,
      minimumHeight: 180,
    });
    ids.forEach(add);
    dock.getPanel("preview")?.api.setActive();
    setLocked(false);
  }
  function ready(event: DockviewReadyEvent) {
    const dock = event.api;
    api.current = dock;
    let restored = false;
    try {
      const saved = JSON.parse(localStorage.getItem(storage) || "null");
      if (
        saved?.panels?.preview &&
        Object.keys(saved.panels).every(
          (id) => id === "preview" || ids.includes(id as PanelId),
        )
      ) {
        dock.fromJSON(saved);
        restored = true;
      }
    } catch {
      /* Invalid layouts fall back to the default workspace. */
    }
    if (!restored) reset();
    setVisible((previous) => {
      const next = dock.panels.map((p) => p.id);
      return next.length === previous.length &&
        next.every((id) => previous.includes(id))
        ? previous
        : next;
    });
    const listener = dock.onDidLayoutChange(() => {
      setVisible((previous) => {
        const next = dock.panels.map((p) => p.id);
        return next.length === previous.length &&
          next.every((id) => previous.includes(id))
          ? previous
          : next;
      });
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        try {
          localStorage.setItem(storage, JSON.stringify(dock.toJSON()));
        } catch {}
      }, 150);
    });
    dispose.current = () => {
      listener.dispose();
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }
  const viewMenu = (
    <div className="workspace-menu" ref={menuRef}>
      <button aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
        View
      </button>
      {menu && (
        <div className="view-menu">
          <strong>Panels</strong>
          {ids.map((id) => (
            <div className="view-row" key={id}>
              <label>
                <input
                  type="checkbox"
                  checked={visible.includes(id)}
                  onChange={(e) =>
                    e.target.checked
                      ? add(id)
                      : api.current?.getPanel(id)?.api.close()
                  }
                />
                {titles[id]}
              </label>
            </div>
          ))}
          <button onClick={() => setLocked((v) => !v)}>
            {locked ? <Lock size={13} /> : <Unlock size={13} />}{" "}
            {locked ? "Buka kunci layout" : "Kunci layout"}
          </button>
          <button onClick={reset}>
            <RotateCcw size={13} />
            Reset layout
          </button>
        </div>
      )}
    </div>
  );
  return (
    <>
      <section className="desktop-workspace">
        {ribbon(viewMenu)}
        <div className="studio-dock">
          <DockviewReact
            components={components}
            defaultTabComponent={tab}
            rightHeaderActionsComponent={header}
            onReady={ready}
            theme={theme}
            dndStrategy="pointer"
            disableFloatingGroups={false}
            floatingGroupBounds="boundedWithinViewport"
            floatingGroupDragHandle="titlebar"
            singleTabMode="fullwidth"
            disableDnd={locked}
            locked={locked}
          />
        </div>
      </section>
    </>
  );
}

import { isWeb } from "@tamagui/constants";
import { Command } from "cmdk";
import { usePathname, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { ROUTES, routeHref, versionFromPath } from "@/components/component-routes";

const STYLE_ID = "cmdk-palette-styles";

const STYLES = `
[cmdk-overlay] {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 100;
  animation: cmdk-fade 0.15s ease-out;
}
[cmdk-dialog] {
  position: fixed;
  top: 18%;
  left: 50%;
  transform: translateX(-50%);
  z-index: 101;
  width: min(560px, calc(100vw - 32px));
  animation: cmdk-pop 0.18s ease-out;
}
[cmdk-root] {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 16px 48px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid rgba(0,0,0,0.08);
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
}
[cmdk-input] {
  width: 100%;
  border: none;
  outline: none;
  padding: 14px 16px;
  font-size: 15px;
  background: transparent;
  color: #111;
  border-bottom: 1px solid #eee;
  box-sizing: border-box;
}
[cmdk-input]::placeholder { color: #999; }
[cmdk-list] {
  max-height: 360px;
  overflow-y: auto;
  padding: 6px;
  scroll-behavior: smooth;
}
[cmdk-item] {
  padding: 9px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #333;
  display: flex;
  align-items: center;
  user-select: none;
}
[cmdk-item][data-selected="true"] {
  background: #f3f3f3;
  color: #000;
}
[cmdk-empty] {
  padding: 28px 12px;
  text-align: center;
  font-size: 13px;
  color: #888;
}
@keyframes cmdk-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes cmdk-pop {
  from { opacity: 0; transform: translate(-50%, -8px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}
`;

function injectStyles() {
  if (!isWeb) return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = STYLES;
  document.head.appendChild(el);
}

type CommandPaletteContext = {
  open: () => void;
};

let openHandler: (() => void) | null = null;

export function openCommandPalette() {
  openHandler?.();
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const openSelf = useCallback(() => setOpen(true), []);

  useEffect(() => {
    if (!isWeb) return;
    injectStyles();
    openHandler = openSelf;

    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };

    window.addEventListener("keydown", down);
    return () => {
      window.removeEventListener("keydown", down);
      if (openHandler === openSelf) openHandler = null;
    };
  }, [openSelf]);

  if (!isWeb) return null;

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Search components"
    >
      <Command.Input placeholder="Search components..." />
      <Command.List>
        <Command.Empty>No components found.</Command.Empty>
        {ROUTES[versionFromPath(pathname)].map((c) => (
          <Command.Item
            key={c.name}
            value={c.title}
            onSelect={() => {
              setOpen(false);
              router.push(routeHref(c.name) as never);
            }}
          >
            {c.title}
          </Command.Item>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}

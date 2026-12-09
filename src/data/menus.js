// Menu definitions. Each item: { label, shortcut?, disabled?, checked?, separator?, onClick? }
const sep = { separator: true };
const off = (label, shortcut) => ({ label, shortcut, disabled: true });

export function appleMenu({ sleep, lock, restart, shutdown, openSettings }) {
  return [
    { label: "About This Mac" },
    sep,
    { label: "System Settings…", onClick: openSettings },
    { label: "App Store…" },
    sep,
    { label: "Recent Items" },
    sep,
    { label: "Force Quit…", shortcut: "⌥⌘⎋" },
    sep,
    { label: "Sleep", onClick: sleep },
    { label: "Restart…", onClick: restart },
    { label: "Shut Down…", onClick: shutdown },
    sep,
    { label: "Lock Screen", shortcut: "⌃⌘Q", onClick: lock },
    { label: "Log Out Mac User…", shortcut: "⇧⌘Q", onClick: lock },
  ];
}

export function photoBoothMenus({ pb, api, quit, hide, zoomed, toggleZoom, closeWindow }) {
  const hasSel = !!pb.selectedId;
  return {
    appItems: [
      { label: "About Photo Booth" },
      sep,
      off("Settings…", "⌘,"),
      sep,
      { label: "Hide Photo Booth", shortcut: "⌘H", onClick: hide },
      off("Hide Others", "⌥⌘H"),
      off("Show All"),
      sep,
      { label: "Quit Photo Booth", shortcut: "⌘Q", onClick: quit },
    ],
    bar: [
      {
        name: "File",
        items: [
          { label: "Take Photo", shortcut: "↩", onClick: () => api.current?.shoot?.() },
          sep,
          { label: "Export…", disabled: !hasSel, onClick: () => pb.exportItem(pb.selectedId) },
          sep,
          { label: "Move to Trash", shortcut: "⌘⌫", disabled: !hasSel, onClick: () => pb.removeItem(pb.selectedId) },
          sep,
          { label: "Close Window", shortcut: "⌘W", onClick: closeWindow },
        ],
      },
      {
        name: "Edit",
        items: [
          off("Undo", "⌘Z"), off("Redo", "⇧⌘Z"), sep,
          off("Cut", "⌘X"), off("Copy", "⌘C"), off("Paste", "⌘V"), off("Select All", "⌘A"),
        ],
      },
      {
        name: "View",
        items: [
          { label: "4-Up", checked: pb.mode === "four", onClick: () => pb.setMode("four") },
          { label: "Single Photo", checked: pb.mode === "single", onClick: () => pb.setMode("single") },
          { label: "Video Clip", checked: pb.mode === "video", onClick: () => pb.setMode("video") },
          sep,
          { label: pb.effectsOpen ? "Hide Effects" : "Show Effects", onClick: () => pb.setEffectsOpen((o) => !o) },
          sep,
          { label: zoomed ? "Exit Full Size" : "Enter Full Size", shortcut: "⌃⌘F", onClick: toggleZoom },
        ],
      },
      {
        name: "Camera",
        items: [
          { label: "FaceTime HD Camera", checked: true },
          sep,
          { label: "Mirror Video", checked: pb.mirror, onClick: () => pb.setMirror((m) => !m) },
        ],
      },
      {
        name: "Window",
        items: [
          { label: "Minimize", shortcut: "⌘M", onClick: hide },
          { label: zoomed ? "Exit Full Size" : "Zoom", onClick: toggleZoom },
          sep,
          { label: "Bring All to Front" },
          sep,
          { label: "Photo Booth", checked: true },
        ],
      },
      { name: "Help", items: [{ label: "Photo Booth Help" }] },
    ],
  };
}

export function finderMenus() {
  return {
    appItems: [
      { label: "About Finder" }, sep,
      off("Settings…", "⌘,"), sep,
      { label: "Empty Trash…", shortcut: "⇧⌘⌫" }, sep,
      off("Hide Finder", "⌘H"), off("Hide Others", "⌥⌘H"),
    ],
    bar: [
      { name: "File", items: [{ label: "New Finder Window", shortcut: "⌘N" }, { label: "New Folder", shortcut: "⇧⌘N" }, sep, off("Close Window", "⌘W")] },
      { name: "Edit", items: [off("Undo", "⌘Z"), off("Redo", "⇧⌘Z"), sep, off("Cut", "⌘X"), off("Copy", "⌘C"), off("Paste", "⌘V"), { label: "Select All", shortcut: "⌘A" }] },
      { name: "View", items: [{ label: "as Icons", shortcut: "⌘1", checked: true }, { label: "as List", shortcut: "⌘2" }, { label: "as Columns", shortcut: "⌘3" }, { label: "as Gallery", shortcut: "⌘4" }] },
      { name: "Go", items: [{ label: "Back", shortcut: "⌘[" }, { label: "Forward", shortcut: "⌘]" }, sep, { label: "Applications", shortcut: "⇧⌘A" }, { label: "Desktop", shortcut: "⇧⌘D" }, { label: "Downloads", shortcut: "⌥⌘L" }] },
      { name: "Window", items: [off("Minimize", "⌘M"), off("Zoom"), sep, { label: "Bring All to Front" }] },
      { name: "Help", items: [{ label: "macOS Help" }] },
    ],
  };
}

export function settingsMenus({ quit, close }) {
  return {
    appItems: [
      { label: "About System Settings" }, sep,
      off("Hide System Settings", "⌘H"), sep,
      { label: "Quit System Settings", shortcut: "⌘Q", onClick: quit },
    ],
    bar: [
      { name: "Edit", items: [off("Undo", "⌘Z"), off("Redo", "⇧⌘Z"), sep, off("Cut", "⌘X"), off("Copy", "⌘C"), off("Paste", "⌘V"), off("Select All", "⌘A")] },
      { name: "View", items: [{ label: "Back", shortcut: "⌘[", disabled: true }, { label: "Forward", shortcut: "⌘]", disabled: true }] },
      { name: "Window", items: [off("Minimize", "⌘M"), { label: "Close", shortcut: "⌘W", onClick: close }, sep, { label: "System Settings", checked: true }] },
      { name: "Help", items: [{ label: "macOS Help" }] },
    ],
  };
}

export const desktopMenu = ({ openSettings } = {}) => [
  { label: "New Folder" },
  sep,
  { label: "Get Info", shortcut: "⌘I" },
  { label: "Change Desktop Background…", onClick: openSettings },
  sep,
  { label: "Use Stacks", shortcut: "⌃⌘0" },
  { label: "Sort By" },
  { label: "Show View Options", shortcut: "⌘J" },
];

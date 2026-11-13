// ======================================================================
// BOOT: wires the top-bar buttons and starts the game (or a #dev=... hook; see src/dev.js).
// ======================================================================
if (typeof document !== "undefined" && !window.__FS_NOBOOT) {
  loadSettings();
  $("btnLook").onclick = () => state && showAppearance();
  $("btnSave").onclick = () => { if (state) { saveGame(); render(); } };
  $("btnLoad").onclick = () => { loadGame(); render(); };
  $("btnNew").onclick = () => { if (confirm("Start a new run? Unsaved progress is lost.")) showCreation(); };
  $("btnSettings").onclick = showSettings;
  $("btnDebug").onclick = () => { debugOn = !debugOn; render(); };
  const dev = /^#dev(?:=(.+))?$/.exec(location.hash || "");
  if (dev && dev[1]) devBoot(dev[1]); else { urlDev = !!dev; showGate(); }
}

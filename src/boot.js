// ======================================================================
// BOOT: wires the top-bar buttons and starts the game (or a #dev=... hook; see src/dev.js).
// ======================================================================
if (typeof document !== "undefined" && !window.__FS_NOBOOT) {
  loadSettings(); applyTheme(); document.addEventListener("keydown", pcKeys); wireTips();
  ["btnLook", "btnSave", "btnLoad", "btnNew", "btnSettings", "btnDebug", "endTurn"].forEach(id => { $(id).textContent = UI_STRINGS[id]; });   // top-bar labels come from UI_STRINGS (src/strings.js)
  $("btnLook").onclick = () => state && showAppearance();
  $("btnSave").onclick = () => { if (state) { saveGame(); render(); } };
  $("btnLoad").onclick = () => { loadGame(); render(); };
  $("btnNew").onclick = () => { if (confirm(US.confirmNew)) showCreation(); };
  $("btnSettings").onclick = showSettings;
  $("btnDebug").onclick = () => { debugOn = !debugOn; render(); };
  const dev = /^#dev(?:=(.+))?$/.exec(location.hash || "");
  if (dev && dev[1]) devBoot(dev[1]); else { urlDev = !!dev; showGate(); }
}

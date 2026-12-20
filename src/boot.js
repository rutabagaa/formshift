// ======================================================================
// BOOT: wires the top-bar buttons and starts the game (or a #dev=... hook; see src/dev.js).
// ======================================================================
if (typeof document !== "undefined" && !window.__FS_NOBOOT) {
  loadSettings(); applyTheme(); document.addEventListener("keydown", pcKeys); wireTips();
  ["btnLook", "btnSave", "btnLoad", "btnNew", "btnSettings", "btnDebug", "endTurn"].forEach(id => { $(id).textContent = UI_STRINGS[id]; });   // top-bar labels come from UI_STRINGS (src/strings.js)
  $("btnLook").onclick = () => state && showAppearance();
  $("btnSave").onclick = () => showSaves(null);   // the slots screen (save / load / export / delete)
  $("btnLoad").onclick = () => showSaves(null);
  $("btnNew").onclick = () => { showMenu(); };   // back to the main menu
  $("btnSettings").onclick = showSettings;
  $("hdrVer").textContent = US.version(GAME_VERSION.replace(/\.0$/, ""));
  $("btnDebug").onclick = () => { debugOn = !debugOn; render(); };
  const dev = /^#dev(?:=(.+))?$/.exec(location.hash || "");
  if (dev && dev[1]) devBoot(dev[1]); else { urlDev = !!dev; showMenu(); }   // no age gate: a private build
}

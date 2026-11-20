// ---------------------------------------------------------------- src/menu.js: main menu (splash) and the save slots screen
// Main menu: Continue (latest slot), New Game, Load, Import save file, and a small dev launcher. Saves: autosave + SAVE_SLOTS manual slots
// (save / load / export / delete), export the current game, import a .json file. Storage lives in src/state.js (writeSlot, readSlot, loadSaveText).
const MENU_RUBRIC = () => (typeof RUBRIC !== "undefined" ? RUBRIC : "");
function slotLine(id, m) {
  if (!m) return `<span class="small">${US.slotEmpty}</span>`;
  const nm = m.name && m.truename && m.name !== m.truename ? `${esc(m.name)} <span class="small">(${esc(m.truename)})</span>` : esc(m.name || m.truename || US.you);
  return `<b>${nm}</b><div class="small">${esc(US.slotWhen(m.day, String(m.hour).padStart(2, "0") + ":00", m.loc))}</div><div class="small">${esc(new Date(m.ts).toLocaleString())}</div>`;
}
function saveFileName(s) { const m = metaOf(s); return `formshift_${String(m.name || "save").replace(/[^A-Za-z0-9_-]+/g, "_")}_day${m.day}.json`; }
function downloadText(name, text) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function exportSlot(id) { const raw = id ? readSlot(id) : state && JSON.stringify(state); if (!raw) return; let s = null; try { s = JSON.parse(raw); } catch (e) {} downloadText(saveFileName(s), raw); }
function afterLoad() { closeOverlay(); lastAutoTurn = state ? state.turnCount : null; render(); }
function importSave(back) {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; const rd = new FileReader();
    rd.onload = () => { const err = loadSaveText(String(rd.result)); if (err) { alert(err); if (back) back(); } else afterLoad(); }; rd.readAsText(f); };
  inp.click();
}
function showMenu() {
  migrateOldSave(); const last = latestSlot();
  overlay(`<div class="mainmenu"><h1 class="mm-title">Formshift</h1>${MENU_RUBRIC()}<p class="small mm-sub">${US.menuSub}</p>
    ${last ? `<button id="mmContinue">${US.menuContinue}</button>` : ""}<button id="mmNew">${US.menuNew}</button><button id="mmLoad">${US.menuLoad}</button><button id="mmImport">${US.menuImport}</button>
    ${state ? `<button id="mmBack" class="mm-small">${US.menuResume}</button>` : ""}<button id="mmDev" class="mm-small">${US.menuDev}</button></div>`, () => {
    if (last) $("mmContinue").onclick = () => { if (loadGame(last)) afterLoad(); };
    $("mmNew").onclick = () => showCreation();
    $("mmLoad").onclick = () => showSaves(showMenu);
    $("mmImport").onclick = () => importSave(showMenu);
    if (state) $("mmBack").onclick = () => { closeOverlay(); render(); };
    $("mmDev").onclick = () => { urlDev = true; devLauncher(); };
  });
}
// The slots screen. back: where Back goes (the main menu, or the game).
function showSaves(back) {
  migrateOldSave(); const M = slotMetaAll(), canSave = !!state && state.mode !== "end";
  const rows = slotIds().map(id => { const m = readSlot(id) ? M[id] || {} : null, label = id === "auto" ? US.slotAuto : US.slotN(id);
    const btn = (k, t, on) => `<button data-s${k}="${id}"${on ? "" : " disabled"}>${t}</button>`;
    return `<div class="packrow slotrow" style="display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--c-ui-packrow-border);padding:6px 0">
      <div style="width:90px" class="small">${label}</div><div style="flex:1">${slotLine(id, m)}</div>
      ${id === "auto" ? "" : btn("save", US.slotSave, canSave)}${btn("load", US.slotLoad, !!m)}${btn("exp", US.slotExport, !!m)}${btn("del", US.slotDelete, !!m)}</div>`; }).join("");
  overlay(`<h2>${US.savesTitle}</h2>${MENU_RUBRIC()}<div style="font-family:var(--font-inline)">${rows}</div>
    <div class="row" style="margin-top:12px">${state ? `<button id="svExportCur">${US.exportCurrent}</button>` : ""}<button id="svImport">${US.menuImport}</button><button id="svBack">${US.back}</button></div>`, () => {
    const on = (k, fn) => document.querySelectorAll(`[data-s${k}]`).forEach(b => { b.onclick = () => fn(b.getAttribute(`data-s${k}`)); });
    on("save", id => { if (readSlot(id) && !confirm(US.confirmOverwrite)) return; writeSlot(id); showSaves(back); });
    on("load", id => { if (state && state.mode !== "end" && !confirm(US.confirmLoad)) return; if (loadGame(id)) afterLoad(); });
    on("exp", id => exportSlot(id));
    on("del", id => { if (confirm(US.confirmDelete)) { deleteSlot(id); showSaves(back); } });
    if (state) $("svExportCur").onclick = () => exportSlot(null);
    $("svImport").onclick = () => importSave(() => showSaves(back));
    $("svBack").onclick = () => (back ? back() : (closeOverlay(), render()));
  });
}
// Autosave: after anything you do in explore mode (once per turn), into the "auto" slot.
let lastAutoTurn = null;
function autosaveTick() { if (!state || state.mode !== "explore" || state.turnCount === lastAutoTurn) return; lastAutoTurn = state.turnCount; autosave(); }

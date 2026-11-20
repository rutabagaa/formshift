// ---------------------------------------------------------------- src/menu.js: main menu (splash) and the save slots screen
// Main menu: Continue (latest slot), New Game, Load, Import save file, and a small dev launcher. Saves: autosave + SAVE_SLOTS manual slots
// (save / load / export / delete), export the current game, import a .json file. Storage lives in src/state.js (writeSlot, readSlot, loadSaveText).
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
function afterLoad() { closeMenu(); closeOverlay(); lastAutoTurn = state ? state.turnCount : null; render(); }
function importSave(back) {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; const rd = new FileReader();
    rd.onload = () => { const err = loadSaveText(String(rd.result)); if (err) { alert(err); if (back) back(); } else afterLoad(); }; rd.readAsText(f); };
  inp.click();
}
// The screen: a full-window layer (#mainMenu) over everything, styled like the game's own panels. Items are a framed list with a selection bar; arrows / W S move, Enter picks, Esc goes back.
let menuItems = [], menuSel = 0, menuBack = null;
function menuLayer() {
  let el = document.getElementById("mainMenu");
  if (!el) { el = document.createElement("div"); el.id = "mainMenu"; document.body.appendChild(el); }
  el.classList.remove("hidden"); document.body.classList.add("menu-open"); closeOverlay(); return el;
}
function closeMenu() { const el = document.getElementById("mainMenu"); if (el) el.classList.add("hidden"); document.body.classList.remove("menu-open"); menuItems = []; }
// items: [{ label, fn, off, small }]; body: extra html above the list
function menuScreen(head, items, back, extra) {
  const el = menuLayer(); menuItems = items; menuBack = back || null; menuSel = Math.max(0, items.findIndex(x => !x.off));
  el.innerHTML = `<div class="mm-stage"><div class="mm-moon" aria-hidden="true"></div><div class="mm-inner">${head}${extra || ""}<div class="mm-panel"><ul class="mm-list">${items.map((x, i) =>
    `<li><button class="mm-item${x.small ? " mm-small" : ""}" data-mm="${i}"${x.off ? " disabled" : ""}>${x.label}</button></li>`).join("")}</ul></div>
    <div class="mm-foot">${US.menuKeys}</div></div></div>`;
  el.querySelectorAll("[data-mm]").forEach(b => { const i = +b.getAttribute("data-mm");
    b.onmouseenter = () => menuFocus(i); b.onclick = () => { const x = menuItems[i]; if (x && !x.off) x.fn(); }; });
  menuFocus(menuSel);
}
function menuFocus(i) { menuSel = i; document.querySelectorAll("#mainMenu .mm-item").forEach((b, k) => b.classList.toggle("sel", k === i)); const b = document.querySelector(`#mainMenu [data-mm="${i}"]`); if (b) b.focus({ preventScroll: false }); }
function menuKeys(e) {
  const el = document.getElementById("mainMenu"); if (!el || el.classList.contains("hidden") || !menuItems.length) return;
  if (!$("overlay").classList.contains("hidden")) return;   // a creation / gate box is up over the menu
  const k = e.key, step = d => { let i = menuSel; for (let n = 0; n < menuItems.length; n++) { i = (i + d + menuItems.length) % menuItems.length; if (!menuItems[i].off) return menuFocus(i); } };
  if (k === "ArrowDown" || k === "s" || k === "S") step(1); else if (k === "ArrowUp" || k === "w" || k === "W") step(-1);
  else if (k === "Enter" || k === " ") { const x = menuItems[menuSel]; if (x && !x.off) x.fn(); } else if (k === "Escape" && menuBack) menuBack(); else { e.stopImmediatePropagation(); return; }   // nothing behind the menu reacts to keys
  e.preventDefault(); e.stopImmediatePropagation();
}
if (typeof window !== "undefined") window.addEventListener("keydown", menuKeys, true);
const MENU_ART = "\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2557   \u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2557  \u2588\u2588\u2557\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\n\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255d\u2588\u2588\u2554\u2550\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255d\u2588\u2588\u2551  \u2588\u2588\u2551\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255d\u255a\u2550\u2550\u2588\u2588\u2554\u2550\u2550\u255d\n\u2588\u2588\u2588\u2588\u2588\u2557  \u2588\u2588\u2551   \u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2554\u255d\u2588\u2588\u2554\u2588\u2588\u2588\u2588\u2554\u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2557     \u2588\u2588\u2551\n\u2588\u2588\u2554\u2550\u2550\u255d  \u2588\u2588\u2551   \u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2551\u255a\u2588\u2588\u2554\u255d\u2588\u2588\u2551\u255a\u2550\u2550\u2550\u2550\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2551\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u255d     \u2588\u2588\u2551\n\u2588\u2588\u2551     \u255a\u2588\u2588\u2588\u2588\u2588\u2588\u2554\u255d\u2588\u2588\u2551  \u2588\u2588\u2551\u2588\u2588\u2551 \u255a\u2550\u255d \u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2551  \u2588\u2588\u2551\u2588\u2588\u2551\u2588\u2588\u2551        \u2588\u2588\u2551\n\u255a\u2550\u255d      \u255a\u2550\u2550\u2550\u2550\u2550\u255d \u255a\u2550\u255d  \u255a\u2550\u255d\u255a\u2550\u255d     \u255a\u2550\u255d\u255a\u2550\u2550\u2550\u2550\u2550\u2550\u255d\u255a\u2550\u255d  \u255a\u2550\u255d\u255a\u2550\u255d\u255a\u2550\u255d        \u255a\u2550\u255d";   // ASCII "FORMSHIFT" (figlet ansi_shadow); under 340px wide the plain title shows instead
const menuTitle = () => `<div class="mm-titlebox"><pre class="mm-art" aria-label="Formshift">${esc(MENU_ART)}</pre><h1 class="mm-title mm-plain">Formshift</h1>${typeof RUBRIC !== "undefined" ? RUBRIC : ""}</div>`;
function showMenu() {
  migrateOldSave(); const last = latestSlot(), live = !!state && state.mode !== "end";
  const items = [];
  if (live) items.push({ label: US.menuResume, fn: () => { closeMenu(); render(); } });
  if (last) items.push({ label: US.menuContinue, fn: () => { if (loadGame(last)) afterLoad(); } });
  items.push({ label: US.menuNew, fn: () => { if (live && !confirm(US.confirmNew)) return; closeMenu(); showCreation(); } },
    { label: US.menuLoad, fn: () => showSaves(showMenu) }, { label: US.menuImport, fn: () => importSave(showMenu) },
    { label: US.menuDev, small: true, fn: () => { closeMenu(); urlDev = true; devLauncher(); } });
  menuScreen(menuTitle(), items, live ? () => { closeMenu(); render(); } : null);
}
// The slots screen, same look. back: where Back / Esc goes (the main menu, or the game when null).
function showSaves(back) {
  migrateOldSave(); const M = slotMetaAll(), canSave = !!state && state.mode !== "end", goBack = back || (() => { closeMenu(); render(); });
  const rows = slotIds().map(id => { const m = readSlot(id) ? M[id] || {} : null, label = id === "auto" ? US.slotAuto : US.slotN(id);
    const btn = (k, t, on) => `<button class="mm-mini" data-s${k}="${id}"${on ? "" : " disabled"}>${t}</button>`;
    return `<div class="mm-slot"><div class="mm-slotid">${label}</div><div class="mm-slotinfo">${slotLine(id, m)}</div>
      <div class="mm-slotbtns">${id === "auto" ? "" : btn("save", US.slotSave, canSave)}${btn("load", US.slotLoad, !!m)}${btn("exp", US.slotExport, !!m)}${btn("del", US.slotDelete, !!m)}</div></div>`; }).join("");
  const items = [];
  if (state) items.push({ label: US.exportCurrent, fn: () => exportSlot(null) });
  items.push({ label: US.menuImport, fn: () => importSave(() => showSaves(back)) }, { label: US.back, fn: goBack });
  menuScreen(`<div class="mm-titlebox mm-titlebox-s"><h2 class="mm-h2">${US.savesTitle}</h2>${typeof RUBRIC !== "undefined" ? RUBRIC : ""}</div>`, items, goBack, `<div class="mm-panel mm-slots">${rows}</div>`);
  const on = (k, fn) => document.querySelectorAll(`#mainMenu [data-s${k}]`).forEach(b => { b.onclick = () => fn(b.getAttribute(`data-s${k}`)); });
  on("save", id => { if (readSlot(id) && !confirm(US.confirmOverwrite)) return; writeSlot(id); showSaves(back); });
  on("load", id => { if (state && state.mode !== "end" && !confirm(US.confirmLoad)) return; if (loadGame(id)) afterLoad(); });
  on("exp", id => exportSlot(id));
  on("del", id => { if (confirm(US.confirmDelete)) { deleteSlot(id); showSaves(back); } });
}
// Autosave: after anything you do in explore mode (once per turn), into the "auto" slot.
let lastAutoTurn = null;
function autosaveTick() { if (!state || state.mode !== "explore" || state.turnCount === lastAutoTurn) return; lastAutoTurn = state.turnCount; autosave(); }

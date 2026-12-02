// Pregnancy / eggs: the two placeholder TERM scenes (docs/BODY_SYSTEM.md "Pregnancy"; PREGNANCY in src/constants.js).
// The engine fires one of these in explore mode when a body you wear carries a pregnancy to the end of its timeline: preg_birth (kind "live") or preg_lay (kind "eggs").
// The Writer fills the text (and can add choices / fx). Flags set when it fires: preg_kind ("live" | "eggs"), preg_by (the species / npc id that was marked as `by`, "" if none): use [if flag:preg_by:<id>].
// The pregnancy itself is already cleared when the scene runs. A thief's stolen body that comes to term resolves silently (th.flags.pregDone / pregBy), no scene.
FS.scene("preg_birth", { text: `[placeholder: your time has come. Labour, the birth, and what follows; the Writer fills this. The pregnancy is over.]` });
FS.scene("preg_lay", { text: `[placeholder: your time has come. You lay the clutch of eggs, and what follows; the Writer fills this. The eggs are gone.]` });

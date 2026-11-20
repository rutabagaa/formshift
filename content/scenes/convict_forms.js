// Forced victory scenes for the convict bodies (trait forceWin): the body takes the choice away after a win. Placeholders for Writer.
// trixie_use: in Trixie's body, after beating a male foe whose Lust was 25 or more. fx bred: maybe it takes (flag-free; body.bredUntil, cond { bred: true }, [if bred]).
FS.scene("trixie_use", { text: `(placeholder) Your goblin body doesn't ask. Before you've caught your breath, you're on top of your beaten foe, using them until your body is satisfied.`, fx: [{ k: "bred" }] });
// alyssa_paws: in Alyssa's body, in heat or with Lust 50+, after any win.
FS.scene("alyssa_paws", { text: `(placeholder) The urge is too strong. You plant a small paw on your beaten foe's face and don't let them up until they've worshipped every toe.` });

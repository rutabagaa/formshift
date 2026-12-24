// Gambling scenes on Tsuzumi (Phase C): three tables, by tier. Each lists its game's stakes as choices (scene field game: <id>, content/games/*.js).
// Placeholder prose: Writer fills it in. Debt to Nuki: state.debt (fx debt, conds debtGte / debtLt); the high table lets you pay it off. Coin stakes only.
FS.scene("svc_shells", { game: "shells", text: `[placeholder: a street dealer on the pier with three shells and a pea, working a crowd of tourists. [if tiny]You have to stand on a crate to see.[/if]]`,
  choices: [{ text: "Walk away", decline: true }] });
FS.scene("svc_chohan", { game: "chohan", text: `[placeholder: the tanuki parlour. Tatami, lanterns, a dealer with a cup and two dice, and a quiet that costs money.][if flag:streak_chohan] You have been reading the dealer's hands.[/if]`,
  choices: [
    { text: "Watch the dealer's hands for a round", fx: [{ k: "flag", f: "streak_chohan", v: 2 }], h: 1, next: "svc_chohan" },
    { text: "Settle your tab", cond: { debtGte: 1, coinGte: 1 }, why: "You owe nothing, or have nothing.", fx: [{ k: "debt", n: -60 }, { k: "coin", n: -60 }], next: "svc_chohan" },
    { text: "Walk away", decline: true }] });
FS.scene("svc_nuki_table", { game: "nuki_table", text: `[placeholder: Nuki's House, the high table. A low lacquered table covered in green cloth, and Nuki himself sat at the far end, tiny, round and delighted. "Stay, stay," he says, "I do so like it when guests stay." He looks you over, [if size:tiny]all of you, from very high up[else][if sizegte:large]all of you, up and up[else]all of you[/if][/if], and does not mention the money. [if cock]His eyes rest a moment on your crotch.[else][if breasts]His eyes rest a moment on your chest.[/if][/if]]`,
  choices: [
    { text: "Settle your tab with Nuki (60 coin)", cond: { debtGte: 1, coinGte: 60 }, why: "You owe nothing, or can't pay it.", fx: [{ k: "debt", n: -60 }, { k: "coin", n: -60 }], next: "svc_nuki_table" },
    { text: "Leave the table", decline: true }] });

// The notice board (Phase D): a service on each island's dock (content/islands/*.js, content/areas/perryn.js). It lists the Crown poster if there is a bounty on you, then today's unread
// rumours (gen: "board", src/scenes.js). Reading one logs it and runs its fx; you stay at the board.
FS.scene("svc_board", { gen: "board", text: `The notice board stands by the dock, a slab of planks bristling with pins and tacks, with new paper pinned over old until the corners are an inch thick. [if rain]The rain has run the ink on everything outside the eave, and most of it's grey smears. [/if][if night]A lantern hangs from the post beside it, and the lower notices sit in its shadow. [/if]Some of it has been up for years. A few of the newest notices are still stiff and white.`,
  choices: [{ text: "Walk away", decline: true }] });

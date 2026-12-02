// The bull species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "bull", { capMods: { wit: -10 }, name: "bull head", noun: "muzzle", species: "bull", tags: ["bull"], cards: ["Heavy Strike"],
    desc: `Your head is a bull's: a broad wet muzzle and a ring of dark skin around the nostrils.`,
    tf: `Your face pushes out into a bull's muzzle.` });

FS.part("horns", "bull_horns", { name: "bull horns", noun: "horns", species: "bull", tags: ["bull", "horns", "horned"],
    desc: `Two thick curved horns rise above your eyes.`,
    tf: `Two thick horns grow from your brow.`,
    passives: [{ id: "horns", text: "Horned: your attacks deal +1 damage.", mods: { attackBonus: 1 } }] });

FS.part("covering", "bull", { name: "bull hide", noun: "fur", color: "brown", species: "bull", tags: ["bull", "furred"],
    desc: `Short, coarse brown hide covers you, thick over the shoulders and neck.`,
    tf: `Coarse brown hide spreads over your skin.` });

FS.part("arms", "bull", { capMods: { might: 10 }, name: "heavy arms", noun: "hands", species: "bull", tags: ["bull"], cards: ["Hard Strike"],
    desc: `Your arms are thick and corded, ending in big hands with blunt nails.`,
    tf: `Your arms thicken and your hands go broad and blunt.` });

FS.part("lowerBody", "bull", { name: "bull legs", noun: "legs", species: "bull", tags: ["bull", "hooved", "biped"], heightMod: 20,
    desc: `You stand on thick legs that bend backward at the ankle and end in cloven hooves.`,
    tf: `Your legs thicken, your ankles lift, and your feet harden into cloven hooves. You gain height.`,
    passives: [{ id: "hoofed", text: "Hooved: +1 block at the start of each turn.", mods: { startBlock: 1 } }] });

FS.part("tail", "bull", { name: "bull tail", noun: "tail", species: "bull", tags: ["bull", "tailed"],
    desc: `A ropy tail with a tuft of black hair on the end swishes behind you.`,
    tf: `A ropy tail with a tuft at the end pushes out above your rump.` });

FS.genitals("bull", {
  m: ["bull cock", "cock", ["cock", "male", "bull"], `Your bull cock is [cockadj] and [girthadj], and it stays a little wet at the tip[if balls], hanging over a [ballsadj] sack that holds [ballcount] balls the size of [ballobj][/if].`],
  f: ["cow pussy", "pussy", ["pussy", "female", "bull"], `Your cow pussy is dark-lipped and deep, [vdepth] and [vloose], and it smells strongly of you.`],
  cards: ["Show Off"]
});

FS.species("bull", {
  label: "minotaur", labelF: "cow-girl",
  endow: {"cockLen":12,"vagDepth":9,"vagLoose":3},
  shape: {"girth":0.22,"ball":0.3,"flare":1,"flareName":""},
  tfPriority: ["lowerBody","head","horns","tail","covering","arms","wings","genitals"],
  form: { name: "Minotaur", species: "bull", height: 195, build: "stocky",
            parts: { horns: "bull_horns", head: "bull", covering: "bull", arms: "bull", lowerBody: "bull", tail: "bull", wings: "none" },
            desc: "Huge, horned and rutting." },
  relieve: {
    cock: [
      "[x]You brace yourself against a fence and take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], and stroke it slow and heavy; it leaks freely onto your wrist.[if balls] Your [ballsadj] balls, the size of [ballobj], hang low.[/if] You snort.[|]You take the edge off with a few quick strokes.[/x]",
      "[x]You grip yourself and work it in long, rough pulls, breath rasping through your nose, while your shoulders roll like a bull at a gate.[if balls] Your [balls] draw up tight.[/if][|]You take the edge off with a few quick strokes.[/x]"
    ],
    pussy: [
      "[x]You rub your deep, [vloose] [pussy] and press your [hand] in, [vdepth], until your thighs tremble and a low sound rises in your chest.[|]You take the edge off with a few quick touches.[/x]",
      "[x]You lean back against a post and work your [hand] over yourself in slow, heavy rolls, until you are wet to the knees and snorting through your nose.[|]You take the edge off with a few quick touches.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound], in thick, heavy ropes[if balls], and your [balls] pulse with every one[/if].[|]You finish with a long breath out.[/x]",
    climaxPussy: "[x]You cum with a [sound], clenching hard around your [hand].[|]You finish with a long breath out.[/x]"
  }
});

// Feral cow: a quadruped lower body (plan feral: noHands, no pants, etc.) and an udder breast type. No sources; content uses { k: "plan", to: "feral" } or the form to enter.
FS.part("arms", "cow_feral", { name: "cow forelegs", noun: "forelegs", hand: "hoof", species: "bull", tags: ["bull"],
    desc: `(placeholder) Your forelegs are a cow's, ending in cloven hooves. You have no hands.`,
    tf: `(placeholder) Your arms drop and thicken into a cow's forelegs, hands gone, hooves on the ground.` });
FS.part("lowerBody", "cow_feral", { name: "feral cow body", noun: "legs", feet: "hooves", species: "bull", tags: ["bull", "hooved"], plan: "feral",
    desc: `(placeholder) You stand on four cloven hooves, a cow's heavy barrel and hindquarters, no human hips left.`,
    tf: `(placeholder) You drop to four hooves; your body lengthens into a cow's barrel and rump.`,
    cards: ["Pounce", "Maul", "Buck"] });
FS.organ("breasts", "udder", { name: "udder", noun: "udder", species: "bull", tags: ["breasts", "bull"],
    desc: `(placeholder) A heavy, cow's udder hangs under your barrel, [cup], with warm teats.`,
    tf: `(placeholder) Your chest settles back and down into a heavy udder under your barrel.` });
FS.form("feral_cow", { name: "Feral cow", species: "bull", height: 160, build: "fat",
    parts: { horns: "bull_horns", head: "bull", covering: "bull", arms: "cow_feral", lowerBody: "cow_feral", tail: "bull", wings: "none" },
    organs: { breastRows: [{ size: 14, type: "udder" }] },
    desc: "(placeholder) A four-legged cow, heavy, with an udder under the barrel. No hands." });

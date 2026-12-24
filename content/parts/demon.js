// The demon species: its label, body numbers, parts, genitals, form preset and relief text.
// Template and notes: content/README.md

FS.part("head", "demon", { name: "demon face", noun: "face", species: "demon", tags: ["demon"],
      desc: `A sleek feline face, sharp-chinned and a little smug, with slit-pupilled eyes that glow like furnace windows. Your smile always shows a few more teeth than is polite, which you consider a feature.`,
      tf: `Heat pools behind your eyes. Your pupils slit and your canines sharpen. You purr. You didn't mean to purr.`,
      passives: [{ id: "grace", text: "Infernal Grace: your lust attacks deal 20% more.", mods: { lustDealtPct: 20 } }],
      cards: ["Charm"] });

FS.part("covering", "demon", { name: "ember fur", noun: "fur", color: "ember red", species: "demon", tags: ["demon", "furred"],
      desc: `Short, plush fur the black of cold slag covers you, and along the ridges of your shoulders and flanks it glows a faint orange when your pulse is up, as if banked coals lived under your skin. You are, at all times, slightly warm to the touch, and people notice.`,
      tf: `Soot-black fur spreads over you, warm as a stove, and faint orange light pulses along your ribs every time you think a thought you'd rather not announce.`,
      passives: [{ id: "hot", text: "Hot-blooded: you take 15% more lust, but deal 10% more.", mods: { lustTakenPct: 15, lustDealtPct: 10 } }], cards: [] });

FS.part("arms", "demon", { name: "clawed arms", noun: "claws", species: "demon", tags: ["demon", "clawed"],
      desc: `Your forearms are corded and fur-backed, ending in long-fingered hands with black, retractable claws you can't help flexing when you're pleased, which is often when other people are about to be hurt.`,
      tf: `Your hands elongate into dark-furred, long-fingered claws; with a flick, black talons spring from the tips. You pose, for no reason, dramatically.`, passives: [], cards: ["Gamble"] });

FS.part("lowerBody", "demon", { name: "demon legs", noun: "legs", species: "demon", tags: ["demon", "biped"], heightMod: 0,
      desc: `You walk on digitigrade, fur-covered legs that end in padded, clawed feet, with the silent, rolling gait of a cat that is absolutely about to do something to you.`,
      tf: `Your calves lengthen and your heels lift; fur and padded toes finish the change. Your walk turns into a strut without asking.`, passives: [], cards: ["Wicked Grope"] });

FS.part("tail", "demon", { name: "spaded tail", noun: "tail", species: "demon", tags: ["demon", "tailed"],
      desc: `A long, whip-thin tail ending in a spade of dark leather swishes behind you, and it betrays your mood far more often than you'd like: up for interest, lashing for irritation, and curled in a very particular way for desire.`,
      tf: `A slender tail unfurls from your tailbone, ending in a smooth spade of dark leather that immediately starts pointing at things you want.`, passives: [], cards: [] });

FS.part("wings", "demon", { name: "leathern wings", noun: "wings", species: "demon", tags: ["demon", "winged"],
      desc: `Leathery, bat-fingered wings fold along your back, veined dark red and warm as a kettle. Spread, they cast a wide dark shape on the walls and lift you in short, heavy bursts that rattle windows and reputations.`,
      tf: `Your shoulder blades itch and then split; leathery, red-veined wings tear free and unfold with a wet *flap*, hot as a kettle.`,
      passives: [{ id: "mantle", text: "Mantle: +2 block at the start of each turn.", mods: { startBlock: 2 } }], cards: ["Shield Bash"] });

// ---- imp parts (small devil bodies; see content/enemies/imp.js). Short placeholders, no passives or cards of their own.
FS.part("head", "imp", { name: "imp head", noun: "face", species: "demon", tags: ["demon"],
      desc: `Your face is small and devilish, with pointed ears and a sharp-toothed grin that's always a little too wide.`,
      tf: `Your face tightens into a small, sharp-featured triangle. Your ears stretch to points, and your grin fills with sharp little teeth.` });

FS.part("horns", "demon_horns", { name: "demon horns", noun: "horns", species: "demon", tags: ["demon", "horns", "horned"],
      desc: `Two backswept horns of dark bone curve from your brow.`,
      tf: `Two horns push up through your brow, hot as coals.` });

FS.part("horns", "imp_horns", { name: "imp horns", noun: "horns", species: "demon", tags: ["demon", "horns", "horned"],
      desc: `Two short curved horns sit on your brow, smooth and warm.`,
      tf: `Two small horns push up through your brow and curl back, still warm from the push.` });
FS.part("covering", "imp_skin", { name: "red skin", noun: "skin", color: "red", species: "demon", tags: ["demon"],
      desc: `Your skin is smooth, bare and red all over, and warm to the touch.`,
      tf: `Your skin smooths out and flushes red, from your scalp to your toes.` });
FS.part("arms", "imp", { name: "imp claws", noun: "claws", species: "demon", tags: ["demon"],
      desc: `Your hands are small and quick, tipped with sharp black claws.`,
      tf: `Your hands shrink and your nails push out into sharp black claws. You tap them together, and they click.` });
FS.part("lowerBody", "imp_goat", { name: "goat legs", noun: "legs", species: "demon", tags: ["demon", "biped", "hooved", "furred"],
      desc: `Your legs are short and goat-like, covered in red fur and bending backward at the knee, with small hooves for feet.`,
      tf: `Your legs shorten and bend backward, sprouting red fur, and your feet harden into small hooves that click on the floor.` });
FS.part("lowerBody", "imp_clawed", { name: "clawed imp legs", noun: "legs", species: "demon", tags: ["demon", "biped", "clawed"],
      desc: `Your legs are short, smooth and red, and your feet end in sharp black claws that click on hard floors.`,
      tf: `Your legs shorten and your feet stretch, the toes growing sharp black claws that click when you walk.` });
FS.part("tail", "imp", { name: "imp tail", noun: "tail", species: "demon", tags: ["demon", "tailed"],
      desc: `A thin red tail curls behind you, ending in a small pointed tip that twitches when you're excited.`,
      tf: `A thin tail grows from the base of your spine, red and quick, with a small pointed tip.` });
FS.part("wings", "imp", { name: "small imp wings", noun: "wings", species: "demon", tags: ["demon", "winged"],
      desc: `Small bat wings sit between your shoulder blades, big enough for a hop and not much more.`,
      tf: `Two small bat wings sprout between your shoulder blades and flap once on their own.` });

FS.genitals("demon", {
  m: ["demon cock", "cock", ["cock", "male", "demon"], `Your demon cock is plain and humanlike, [cockadj] and [girthadj], a little redder and warmer than the rest of you[if balls], with [ballcount] [ballsadj] balls the size of [ballobj] under it[/if].`],
  f: ["demon pussy", "pussy", ["pussy", "female", "demon"], `Your demon pussy is a hot, plush, orange-lit cleft between dark-furred thighs, a [vdepth] velvety, [vloose] furnace that squeezes in slow pulses when you're watched. The clit above is bright and swollen and absolutely unashamed.`],
  cards: ["Full Tease"],
  passives: [{"id":"sensitive","text":"Hypersensitive: you take 20% more lust.","mods":{"lustTakenPct":20}}]
});

FS.species("demon", {
  label: "demon",
  endow: {"cockLen":8,"vagDepth":7,"vagLoose":2},
  shape: {"girth":0.23,"ball":0.28,"flare":1,"flareName":""},
  tfPriority: ["wings","head","horns","tail","covering","arms","lowerBody","genitals"],
  form: { name: "Demon",        species: "demon",  height: 182, build: "lean", bustF: 5,
            parts: { head: "demon", horns: "demon_horns", covering: "demon", arms: "demon", lowerBody: "demon", tail: "demon", wings: "demon" },
            desc: "Horned, winged and warm to the touch." },
  relieve: {
    cock: [
      "[x]You take your [cock] in your [hand:adj] [hand], [cockadj] and [girthadj], warm to the point of burning, and stroke it slowly until each pass makes the shaft throb harder.[if balls] Your [balls] draw up tight, hot against you.[/if][if horns] Your [horns] glow faintly as you work.[/if][|]You take it slow and let the heat build until it breaks.[/x]",
      "[x]You grip the whole [cockadj] length of it and squeeze, hips rolling, steam curling from your skin.[if tailed] Your [tail] coils round your thigh.[/if][if balls] Your [ballsadj] balls, the size of [ballobj], draw up hard.[/if][|]You spend a long hot minute taking the edge off.[/x]"
    ],
    pussy: [
      "[x]Your [pussy] is flushed and hot to the touch, and it glows faintly orange between the folds. You work your [hand] into the [vdepth], [vloose] heat, and the glow brightens with every thrust.[|]You take it slow and let the heat build until it breaks.[/x]",
      "[x]You stroke the slick, glowing lips and steam curls off your [hand]; you dip in, then deeper, a [vdepth] heat gripping you.[if tailed] Your [tail] flicks behind you.[/if][|]You spend a long hot minute taking the edge off.[/x]"
    ],
    climaxCock: "[x]You cum with a [sound][if cock:demon], and warm cum spatters the stones[/if].[|]You finish with a low, warm shudder.[/x]",
    climaxPussy: "[x]You cum with a [sound]; the glow flares, and wet heat floods your [hand].[|]You finish with a low, warm shudder.[/x]"
  }
});

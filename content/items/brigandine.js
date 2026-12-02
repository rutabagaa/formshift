// Gear (Phase B): a sidegrade, not flat power. Fields: src/wear.js and FORMATS.md. Writer text (batch 1); placeholder numbers.
FS.item("brigandine", { name: "Brigandine Vest", text: "A stiff leather vest with steel plates riveted on the inside, heavy and hot. It'll turn a blade, and it won't let you bend.",
    equip: { slot: "upper", wear: "You are wearing a stiff brigandine vest, the plates riveted under the leather creaking when you move.", stats: { might: 5, grace: -5 }, mods: { openBlock: 2 },
      fit: { notTag: ["taur"], sizeMin: "small", sizeMax: "large", why: "It was cut for somebody between small and large, standing on two legs, and it won't close around you." } } });

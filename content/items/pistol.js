// The starting fantasy pistol (START_GEAR). Gear: each pistol is its own instance and owns its card, mutations and all. The gunsmith changes which card it gives.
FS.item("pistol", { name: "Pistol", text: "[placeholder item] A short flintlock with a brass-capped grip. It has never once misfired, which is its own kind of strange.",
    equip: { pool: ["Perfect Shot", "Lucky Shot", "Pistol-Whip"], skill: "Perfect Shot" } });

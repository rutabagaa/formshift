// Meeting the Crown officer at the stocks. Mouth off and he won't talk to you this run (the stocks still work).
FS.event("meet_crown_officer", { r: "local", at: "perryn", area: "southern_docks", time: ["morning", "afternoon"], meets: "crown_officer", npc: "crown_officer", h: 1,
    blurb: "A Crown officer asks your business.", title: "Papers, Please",
    text: `(placeholder) A lion in a white Crown coat steps in front of you and asks your business in Port Perryn.`,
    choices: [
      { text: "Answer politely.", fx: [{ k: "unlockNpc", id: "crown_officer" }], next: "meet_crown_officer_ok" },
      { text: "Tell him to mind his own.", fx: [{ k: "loseNpc", id: "crown_officer" }], next: "meet_crown_officer_lost" } ] });
FS.scene("meet_crown_officer_ok", { text: `(placeholder) He nods and notes something down. "Keep out of trouble, citizen."` });
FS.scene("meet_crown_officer_lost", { text: `(placeholder) His eyes narrow. He won't be passing the time of day with you again.` });

// TEST ITEM (for brandy, not a core mechanic): the Mirror Hex. At the start of your next fight your body becomes a copy of the foe's (copyBody, src/swap.js), then the hex is spent.
// Get it for testing: #dev=curse:mirror_hex, or the choice on the Perryn tonic stall (svc_tonics).
FS.curse("mirror_hex", { name: "Mirror Hex", removeCost: 20, icon: "\u25C8", brief: "Your next foe's body becomes yours",
  text: "A little mirror charm, waiting for your next fight. When it starts, your body becomes an exact copy of your foe's, and the hex is spent.",
  onFightStart: [{ k: "copyBody", foe: true, name: true, pronouns: true, text: "*The little mirror charm goes cold against you, and your foe's reflection slides out of it and over you like water. Your body pulls, folds and settles into their exact shape, every part, size and colour of it; when it's done, the two of you are staring at the same body.*" }], clearOnFightStart: true });
FS.sceneChoice("svc_tonics", { text: "Pick up the little mirror charm.", cond: { notCurse: "mirror_hex" }, ifUnmet: "hide", fx: [{ k: "curse", id: "mirror_hex" }], next: "svc_tonics" });

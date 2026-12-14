// DEMO (placeholder): the Mirror Hex. At the start of your next fight your body becomes a copy of the foe's (copyBody, src/swap.js), then the hex is spent.
// Get it for testing: #dev=curse:mirror_hex, or the placeholder choice on the curio stall (svc_curios).
FS.curse("mirror_hex", { name: "Mirror Hex", removeCost: 20, icon: "\u25C8", brief: "[placeholder] Waiting to reflect the next foe",
  text: "[placeholder: a hex that waits for your next fight, then makes your body a copy of the foe's.]",
  onFightStart: [{ k: "copyBody", foe: true, name: true, pronouns: true }], clearOnFightStart: true });
FS.sceneChoice("svc_curios", { text: "[placeholder] Ask about the little mirror charm", cond: { notCurse: "mirror_hex" }, ifUnmet: "hide", fx: [{ k: "curse", id: "mirror_hex" }] });

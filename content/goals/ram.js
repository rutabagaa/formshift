// Ram / sheep goals, on the bull / cowgirl pattern (docs/BODY_SYSTEM.md "Goals", "Gender targets").
// "ram" is the default horned form. "sheep" uses the sheep form (fluffy covering, no horns) and pushes toward female.
FS.goal("ram", { template: "ram" });
FS.goal("sheep", { template: "sheep", pickFrom: 99,
  gender: { if: { spGte: ["ram", 2] }, cocks: 0, pussy: true, balls: false, breastRows: 1 },
  steps: [
    { id: "soft", grow: { what: "tone", n: -2, to: 25 } },
    { id: "fleece", grow: { what: "weight", n: 1, to: 50 } },
    { id: "hips", grow: { what: "hips", n: 1, to: 8 } },
    { id: "bust", grow: { what: "bust", n: 1, to: 8 } },
    { id: "ass", grow: { what: "ass", n: 1, to: 7 } }
  ] });

// Lasting effect (Phase B). Fields are described in src/wear.js and FORMATS.md. Placeholder text and numbers.
FS.curse("Crown Brand", { noRemove: true, tags: ["Curse", "Brand"], icon: "\u2691", brief: "Property of the Crown", bodyTags: ["branded", "crown_owned"], stats: { will: -1 }, until: { repGte: { crown: 10 } },
    look: `(placeholder) A small Crown mark is burned into your skin where anyone can read it.`,
    endText: `(placeholder) The Crown strikes you off its books. The mark stays, but it means nothing now.`,
    text: "[placeholder] A faction mark: Crown NPCs and guards can check the crown_owned tag. Will -1. It cannot be lifted at a healer; it fades once your Crown standing is high enough." });

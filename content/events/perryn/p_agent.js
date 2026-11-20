FS.event("p_agent", { r: "local", at: "perryn", area: "underdock", blurb: "A well-dressed stranger has an offer.", warn: "tf", title: "A Demon's Agent", h: 1, text: `A stranger in a good black coat is standing under the bridge where nobody in a good black coat has any business standing, with not a speck of damp on him. He's handsome in a way that's hard to hold in your head, with a smile that stays put a moment too long, and he has a leather folder open in one hand and a pen already held out in the other. "A bargain," he says pleasantly. "Coin in hand, and a little something extra besides - strength, appetite, all sorts. My employer only asks for your signature at the bottom." The ink on the nib is red, and it's moving.`,
    choices: [
      { text: "Sign", fx: [{ k: "corr", n: 8 }, { k: "coin", n: 30 }, { k: "tf", form: "demon", n: 1 }, { k: "curse", pool: ["Demon's Brand"] }, { k: "libido", n: 5 }] },
      { text: "Decline" }
    ] });

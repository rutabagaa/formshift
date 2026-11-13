FS.event("t_greet", { r: "local", at: "tsuzumi", area: "veranda", title: "Nuki Greets You", h: 1,
    text: `[placeholder: describe Nuki, a short portly tanuki in good clothes]\n"Well, well! Always a pleasure to see a new guest... tell me, how have you found the facilities? I presume the staff have made you feel right at home, kehehe~"`,
    choices: [{ text: "Accept a pear cider", fx: [{ k: "mental", n: 2 }, { k: "lust", n: -3 }] }, { text: "Just nod" }] });

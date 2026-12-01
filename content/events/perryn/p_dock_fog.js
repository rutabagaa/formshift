FS.event("p_dock_fog", { r: "local", at: "perryn", area: "southern_docks", weather: ["fog"], once: true, blurb: "A ship sounds its horn in the fog.", title: "Horn in the Fog", h: 1,
    text: `[placeholder: the fog is so thick the water has gone. A ship sounds its horn somewhere near and doesn't appear.]`,
    choices: [{ text: "Listen", fx: [{ k: "mental", n: 2 }] }, { text: "Go back inside" }] });

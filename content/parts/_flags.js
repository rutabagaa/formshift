// Part flags for parts whose own file is not touched (FS.partFlags: "slot:partId" -> flags). A new part lists `flags: [...]` inline instead; the two merge.
// Only the obvious ones are mapped; add more when a line needs them. Flag ids and their word pools: content/parts/_flag_words.js.
FS.partFlags({
  "head:gnoll": ["muzzled"], "covering:gnoll": ["furred"], "arms:gnoll": ["pawed"], "lowerBody:gnoll": ["pawed", "padded"], "tail:gnoll": ["furred"],
  "head:dog": ["muzzled"], "covering:dog": ["furred"], "arms:dog": ["pawed"], "lowerBody:dog": ["pawed", "padded"], "tail:dog": ["furred"],
  "head:fennec": ["muzzled"], "covering:fennec": ["furred"], "arms:fennec": ["pawed"], "lowerBody:fennec": ["pawed", "padded"], "tail:fennec": ["furred", "fluffy"],
  "head:tanuki": ["muzzled"], "covering:tanuki": ["furred", "fluffy"], "arms:tanuki": ["pawed"], "lowerBody:tanuki": ["pawed", "padded"], "tail:tanuki": ["furred", "fluffy"],
  "head:lion": ["muzzled"], "covering:lion": ["furred"], "arms:lion": ["pawed"], "lowerBody:lion": ["pawed", "padded"], "tail:lion": ["furred", "long"],
  "head:otter": ["muzzled"], "covering:otter": ["furred"], "arms:otter": ["pawed"], "lowerBody:otter": ["pawed"], "tail:otter": ["furred", "long"],
  "head:rat": ["muzzled"], "covering:rat": ["furred"], "arms:rat": ["pawed"], "lowerBody:rat": ["pawed"], "tail:rat": ["smooth", "long", "prehensile"],
  "head:horse": ["muzzled"], "covering:horse": ["furred"], "lowerBody:horse": ["hoofed"], "tail:horse": ["furred", "long"],
  "head:bull": ["muzzled"], "covering:bull": ["furred"], "lowerBody:bull": ["hoofed"], "tail:bull": ["furred", "long"],
  "head:stag": ["muzzled"], "covering:stag": ["furred"], "lowerBody:stag": ["hoofed"], "tail:stag": ["furred"],
  "head:corvid": ["beaked"], "covering:corvid": ["feathered"], "lowerBody:corvid": ["taloned"], "tail:corvid": ["feathered"],
  "covering:imp_skin": ["smooth"], "lowerBody:imp_goat": ["hoofed", "furred"], "lowerBody:imp_clawed": ["taloned"],
  "covering:eel": ["smooth"], "tail:eel": ["smooth", "long"],
  "covering:human": ["smooth"], "covering:orc": ["smooth"], "covering:goblin": ["smooth"]
});

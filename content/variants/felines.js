// Colour / build variants of the generic feline (species "cat", content/parts/cat.js). They share every cat part.
// Lion is a separate species and is not based on these. Each variant is also a TF goal by its own id.
FS.variant("panther", { base: "cat", label: "Panther", colors: { fur: "black" }, height: 180, build: "muscular",
  organs: { breastRows: [{ size: 3 }, { size: 2 }, { size: 2 }] } });
FS.variant("leopard", { base: "cat", label: "Leopard", colors: { fur: "gold" }, height: 170, build: "lithe",
  organs: { breastRows: [{ size: 3 }, { size: 2 }, { size: 2 }] } });
FS.variant("cougar", { base: "cat", label: "Cougar", colors: { fur: "tan" }, height: 178, build: "muscular",
  organs: { breastRows: [{ size: 3 }, { size: 2 }, { size: 2 }] } });

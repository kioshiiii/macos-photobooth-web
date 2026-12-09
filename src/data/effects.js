// Photo Booth style effects, implemented with CSS filters so they work
// both on the live <video> and when drawing to a canvas (ctx.filter).
export const EFFECTS = [
  { id: "sepia",   name: "Sepia",          filter: "sepia(1) contrast(1.05)" },
  { id: "bw",      name: "Black & White",  filter: "grayscale(1) contrast(1.1)" },
  { id: "glow",    name: "Glow",           filter: "brightness(1.2) saturate(1.4) contrast(.85)" },
  { id: "comic",   name: "Comic Book",     filter: "contrast(1.8) saturate(1.6) brightness(1.05)" },
  { id: "normal",  name: "Normal",         filter: "none" },
  { id: "xray",    name: "X-Ray",          filter: "grayscale(1) invert(1) contrast(1.2)" },
  { id: "pop",     name: "Pop Art",        filter: "saturate(3) contrast(1.4) hue-rotate(-15deg)" },
  { id: "thermal", name: "Thermal Camera", filter: "hue-rotate(180deg) saturate(2.5) contrast(1.3)" },
  { id: "faded",   name: "Faded",          filter: "saturate(.6) contrast(.85) brightness(1.1)" },

  // ---- page 2 -------------------------------------------------------------
  // `overlay` effects draw animated sprites on top (see utils/overlays.js)
  { id: "hearts",  name: "Hearts",         filter: "saturate(1.15) brightness(1.05)", overlay: "hearts" },
  { id: "birds",   name: "Birds",          filter: "saturate(1.1)",                   overlay: "birds" },
  { id: "night",   name: "Night Vision",   filter: "grayscale(1) sepia(1) hue-rotate(60deg) saturate(3) brightness(1.1) contrast(1.2)" },
  { id: "warm",    name: "Warm",           filter: "sepia(.35) saturate(1.3) brightness(1.05)" },
  { id: "cool",    name: "Cool",           filter: "hue-rotate(-20deg) saturate(1.1) brightness(1.03)" },
  { id: "vintage", name: "Vintage",        filter: "sepia(.5) contrast(1.15) brightness(.95) saturate(.9)" },
  { id: "dreamy",  name: "Dreamy",         filter: "blur(1.5px) brightness(1.15) saturate(1.3)" },
  { id: "noir",    name: "Noir",           filter: "grayscale(1) contrast(1.6) brightness(.9)" },
  { id: "highkey", name: "High Key",       filter: "brightness(1.35) contrast(.8) saturate(.8)" },
];

export const EFFECTS_PER_PAGE = 9;
export const effectById = (id) => EFFECTS.find((e) => e.id === id) ?? EFFECTS.find((e) => e.id === "normal");

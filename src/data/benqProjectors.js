const fullHD = "Full HD · 1920 × 1080";
const uhd = "4K UHD · 3840 × 2160";
const wxga = "WXGA · 1280 × 800";

// Los nombres alternativos corresponden al mismo proyector.
export const projectorGroups = [
  {
    id: "full-hd",
    title: "Full HD",
    models: [
      { model: "LH600ST+", resolution: fullHD, throwRatio: "0,69–0,83", lumens: 3000, light: "4LED" },
      { model: "LH830ST", resolution: fullHD, throwRatio: "0,496", lumens: 4000, light: "Láser" },
      { model: "LH835ST", alias: "AH700ST", resolution: fullHD, throwRatio: "0,69–0,83", lumens: 4000, light: "Láser" },
      { model: "LH850ST", alias: "AH500ST", resolution: fullHD, throwRatio: "0,499", lumens: 4000, light: "Láser" },
      { model: "LH860ST", resolution: fullHD, throwRatio: "0,5", lumens: 5000, light: "Láser" },
    ],
  },
  {
    id: "4k",
    title: "4K UHD",
    models: [
      { model: "LK830ST", resolution: uhd, throwRatio: "0,496", lumens: 4000, light: "Láser" },
      { model: "LK835ST", alias: "AK700ST", resolution: uhd, throwRatio: "0,69–0,83", lumens: 4000, light: "Láser" },
      { model: "LK954ST", alias: "LK936ST", resolution: uhd, throwRatio: "0,81–0,89", lumens: 5100, light: "Láser" },
      { model: "BR9708", alias: "Aurora", resolution: uhd, throwRatio: "0,5 o 0,7–0,9 según lente", lumens: 2600, light: "Láser azul" },
      { model: "AK800ST", resolution: uhd, throwRatio: "0,69–0,83", lumens: 5000, light: "Láser" },
      { model: "AK900ST", resolution: uhd, throwRatio: "0,81–0,89", lumens: 6000, light: "Láser" },
    ],
  },
  {
    id: "wxga-wuxga",
    title: "WXGA y WUXGA",
    models: [
      { model: "LW600ST+", resolution: wxga, throwRatio: "0,72–0,87", lumens: 3200, light: "4LED" },
      { model: "LW610ST2", resolution: wxga, throwRatio: "0,49", lumens: 3600, light: "Láser" },
      { model: "LW830ST", resolution: wxga, throwRatio: "0,521", lumens: 4000, light: "Láser" },
      { model: "LU935ST", resolution: "WUXGA · 1920 × 1200", throwRatio: "0,81–0,89", lumens: 5500, light: "Láser" },
    ],
  },
];

export function benqProductUrl(slug) {
  const base = "https://www.benq.eu/es-es";
  if (slug === "ak800st" || slug === "ak900st") return `${base}/projector/golf/${slug}/spec.html`;
  // En España estos tres modelos incluyen la tabla en la propia página de producto.
  const path = ["lh835st", "br9708", "lw830st"].includes(slug) ? ".html" : "/specifications.html";
  return `${base}/business/projector/${slug}${path}`;
}

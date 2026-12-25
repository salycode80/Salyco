const models = [
  ["imperial", /^(?:امپریال|imperial|emperial)$/i],
  ["hermes", /^(?:هرمس|hermes)$/i],
  ["prestige", /^(?:پرستیژ|prestige)$/i],
];

export function studioImages(product) {
  if (product.category !== "mattress") return [];
  const name = product.name.normalize("NFKC").replace(/[\u064B-\u065F]/g, "")
    .replace(/ي/g, "ی").replace(/^(تشک |سالیکو |مدل )+/, "")
    .replace(/\s*\([^)]*\)$/, "").trim();
  const model = models.find(([, pattern]) => pattern.test(name))?.[0];
  if (!model) return [];
  return ["نمای کامل", "دوخت و بافت پارچه", "نمای کناری", "نمای روبه‌رو"].map((view, index) => ({
    key: model + index,
    src: `/products/${model}/${index}.jpg`,
    alt: `${view}، ${product.name}`,
  }));
}

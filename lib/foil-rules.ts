// Riftbound print rules (not exposed directly by the Riftcodex API): Rare,
// Epic, Showcase and Promo cards pulled from boosters are foil-only prints —
// this is an intrinsic property of the card, not something a collector
// chooses. The "Origins: Proving Grounds" starter deck (set_id "OGS") is the
// one exception, printing everything non-foil regardless of rarity.
const ALWAYS_FOIL_RARITIES = new Set(["Rare", "Epic", "Showcase", "Promo"]);
const NON_FOIL_ONLY_SET_IDS = new Set(["OGS"]);

export function isInherentlyFoil(card: { setId: string; rarity: string | null }): boolean {
  if (NON_FOIL_ONLY_SET_IDS.has(card.setId)) return false;
  return Boolean(card.rarity && ALWAYS_FOIL_RARITIES.has(card.rarity));
}

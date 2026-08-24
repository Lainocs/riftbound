// Riftbound print rules (per the game's booster/starter structure, not exposed
// directly by the Riftcodex API): Rare/Epic/Showcase/Promo cards pulled from
// boosters are foil-only, while Commons/Uncommons print in both finishes.
// The "Origins: Proving Grounds" starter deck (set_id "OGS") is the one
// exception — everything in it, regardless of rarity, prints non-foil only.
const ALWAYS_FOIL_RARITIES = new Set(["Rare", "Epic", "Showcase", "Promo"]);
const NON_FOIL_ONLY_SET_IDS = new Set(["OGS"]);

export type FoilEligibility = "toggleable" | "always" | "never";

export function getFoilEligibility(card: { setId: string; rarity: string | null }): FoilEligibility {
  if (NON_FOIL_ONLY_SET_IDS.has(card.setId)) return "never";
  if (card.rarity && ALWAYS_FOIL_RARITIES.has(card.rarity)) return "always";
  return "toggleable";
}

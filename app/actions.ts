"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/lib/db";
import { cards, userCardStatus } from "@/lib/db/schema";
import { getFoilEligibility } from "@/lib/foil-rules";
import { riftcodexCardSchema, riftcodexSetSchema } from "@/lib/riftcodex";
import { upsertCards, upsertSets } from "@/lib/sync-catalog";

export async function refreshSets(payload: unknown) {
  const remoteSets = z.array(riftcodexSetSchema).parse(payload);
  return upsertSets(remoteSets);
}

export async function refreshCardsBatch(payload: unknown) {
  const remoteCards = z.array(riftcodexCardSchema).parse(payload);
  return upsertCards(remoteCards);
}

export async function finalizeRefresh() {
  revalidatePath("/");
}

export async function toggleCardStatus(
  cardId: string,
  field: "owned" | "foil",
  value: boolean,
) {
  const [cardMeta] = await db
    .select({ setId: cards.setId, rarity: cards.rarity })
    .from(cards)
    .where(eq(cards.id, cardId));
  const eligibility = cardMeta ? getFoilEligibility(cardMeta) : "toggleable";

  let owned: boolean | undefined;
  let foil: boolean | undefined;

  if (eligibility === "never") {
    // No foil printing exists for this card (e.g. Proving Grounds starter deck).
    owned = field === "owned" ? value : undefined;
    foil = false;
  } else if (eligibility === "always") {
    // Booster Rare/Epic/Showcase/Promo prints are foil-only: foil mirrors owned.
    owned = value;
    foil = value;
  } else {
    // Owning a foil implies owning the card; un-owning a card implies it isn't foil.
    owned = field === "owned" ? value : value ? true : undefined;
    foil = field === "foil" ? value : !value ? false : undefined;
  }

  await db
    .insert(userCardStatus)
    .values({
      cardId,
      owned: owned ?? false,
      foil: foil ?? false,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: userCardStatus.cardId,
      set: {
        owned: owned === undefined ? sql`${userCardStatus.owned}` : owned,
        foil: foil === undefined ? sql`${userCardStatus.foil}` : foil,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/");
}

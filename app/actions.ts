"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/lib/db";
import { userCardStatus } from "@/lib/db/schema";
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
  // Owning a foil implies owning the card; un-owning a card implies it isn't foil.
  const owned = field === "owned" ? value : value ? true : undefined;
  const foil = field === "foil" ? value : !value ? false : undefined;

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

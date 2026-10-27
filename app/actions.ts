"use server";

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

export async function toggleOwned(cardId: string, value: boolean) {
  await db
    .insert(userCardStatus)
    .values({ cardId, owned: value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: userCardStatus.cardId,
      set: { owned: value, updatedAt: new Date() },
    });

  revalidatePath("/");
}

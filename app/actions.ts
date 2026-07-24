"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { userCardStatus } from "@/lib/db/schema";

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

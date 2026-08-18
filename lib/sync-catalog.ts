import { sql } from "drizzle-orm";

import { db } from "./db";
import { cards, sets } from "./db/schema";
import { fetchAllCards, fetchAllSets, type RiftcodexCard, type RiftcodexSet } from "./riftcodex";

function toSetRow(set: RiftcodexSet) {
  return {
    setId: set.set_id,
    name: set.name,
    cardCount: set.card_count ?? 0,
    publishedOn: set.published_on ? new Date(set.published_on) : null,
  };
}

function toCardRow(card: RiftcodexCard) {
  return {
    id: card.id,
    riftboundId: card.riftbound_id,
    name: card.name,
    cleanName: card.metadata.clean_name ?? card.name,
    collectorNumber: card.collector_number,
    setId: card.set.set_id,
    setLabel: card.set.label,
    type: card.classification.type,
    supertype: card.classification.supertype,
    rarity: card.classification.rarity,
    domain: card.classification.domain ?? [],
    tags: card.tags ?? [],
    energy: card.attributes.energy,
    might: card.attributes.might,
    power: card.attributes.power,
    textPlain: card.text.plain,
    flavourText: card.text.flavour,
    imageUrl: card.media.image_url,
    artist: card.media.artist,
    orientation: card.orientation,
    alternateArt: card.metadata.alternate_art ?? false,
    signature: card.metadata.signature ?? false,
    overnumbered: card.metadata.overnumbered ?? false,
    updatedOn: card.metadata.updated_on ? new Date(card.metadata.updated_on) : null,
    syncedAt: new Date(),
  };
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export async function upsertSets(remoteSets: RiftcodexSet[]) {
  const setRows = remoteSets.map(toSetRow);
  for (const batch of chunk(setRows, 200)) {
    await db
      .insert(sets)
      .values(batch)
      .onConflictDoUpdate({
        target: sets.setId,
        set: {
          name: sql`excluded.name`,
          cardCount: sql`excluded.card_count`,
          publishedOn: sql`excluded.published_on`,
        },
      });
  }
  return { setsCount: remoteSets.length };
}

export async function upsertCards(remoteCards: RiftcodexCard[]) {
  const cardRows = remoteCards.map(toCardRow);
  for (const batch of chunk(cardRows, 200)) {
    await db
      .insert(cards)
      .values(batch)
      .onConflictDoUpdate({
        target: cards.id,
        set: {
          riftboundId: sql`excluded.riftbound_id`,
          name: sql`excluded.name`,
          cleanName: sql`excluded.clean_name`,
          collectorNumber: sql`excluded.collector_number`,
          setId: sql`excluded.set_id`,
          setLabel: sql`excluded.set_label`,
          type: sql`excluded.type`,
          supertype: sql`excluded.supertype`,
          rarity: sql`excluded.rarity`,
          domain: sql`excluded.domain`,
          tags: sql`excluded.tags`,
          energy: sql`excluded.energy`,
          might: sql`excluded.might`,
          power: sql`excluded.power`,
          textPlain: sql`excluded.text_plain`,
          flavourText: sql`excluded.flavour_text`,
          imageUrl: sql`excluded.image_url`,
          artist: sql`excluded.artist`,
          orientation: sql`excluded.orientation`,
          alternateArt: sql`excluded.alternate_art`,
          signature: sql`excluded.signature`,
          overnumbered: sql`excluded.overnumbered`,
          updatedOn: sql`excluded.updated_on`,
          syncedAt: sql`excluded.synced_at`,
        },
      });
  }
  return { cardsCount: remoteCards.length };
}

export async function upsertCatalog(remoteSets: RiftcodexSet[], remoteCards: RiftcodexCard[]) {
  const { setsCount } = await upsertSets(remoteSets);
  const { cardsCount } = await upsertCards(remoteCards);
  return { setsCount, cardsCount };
}

export async function syncCatalog() {
  const [remoteSets, remoteCards] = await Promise.all([
    fetchAllSets(),
    fetchAllCards(),
  ]);

  return upsertCatalog(remoteSets, remoteCards);
}

import { and, asc, desc, eq, ilike, isNull, or, sql, SQL } from "drizzle-orm";

import { db } from "./index";
import { cards, sets, userCardStatus } from "./schema";

export const PAGE_SIZE = 60;

export type CollectionStatus = "all" | "owned" | "missing" | "foil";
export type SortField = "name" | "collector_number" | "rarity" | "energy";
export type SortDir = "asc" | "desc";

export type CardFilters = {
  status: CollectionStatus;
  rarity?: string;
  setId?: string;
  domain?: string;
  tag?: string;
  type?: string;
  energy?: number;
  q?: string;
  sort: SortField;
  dir: SortDir;
  page: number;
};

export type CardWithStatus = typeof cards.$inferSelect & {
  owned: boolean;
  foil: boolean;
};

const sortColumn = {
  name: cards.name,
  collector_number: cards.collectorNumber,
  rarity: cards.rarity,
  energy: cards.energy,
} as const;

function buildWhere(filters: CardFilters): SQL | undefined {
  const conditions: SQL[] = [];

  if (filters.status === "owned") {
    conditions.push(eq(userCardStatus.owned, true));
  } else if (filters.status === "missing") {
    conditions.push(
      or(eq(userCardStatus.owned, false), isNull(userCardStatus.owned))!,
    );
  } else if (filters.status === "foil") {
    conditions.push(eq(userCardStatus.foil, true));
  }

  if (filters.rarity) conditions.push(eq(cards.rarity, filters.rarity));
  if (filters.setId) conditions.push(eq(cards.setId, filters.setId));
  if (filters.type) conditions.push(eq(cards.type, filters.type));
  if (typeof filters.energy === "number") {
    conditions.push(eq(cards.energy, filters.energy));
  }
  if (filters.domain) {
    conditions.push(sql`${filters.domain} = ANY(${cards.domain})`);
  }
  if (filters.tag) {
    conditions.push(sql`${filters.tag} = ANY(${cards.tags})`);
  }
  if (filters.q) {
    conditions.push(ilike(cards.name, `%${filters.q}%`));
  }

  return conditions.length ? and(...conditions) : undefined;
}

export async function getCards(filters: CardFilters) {
  const where = buildWhere(filters);
  const column = sortColumn[filters.sort];
  const orderFn = filters.dir === "asc" ? asc : desc;
  const offset = (filters.page - 1) * PAGE_SIZE;

  const rowsQuery = db
    .select({
      card: cards,
      owned: sql<boolean>`coalesce(${userCardStatus.owned}, false)`,
      foil: sql<boolean>`coalesce(${userCardStatus.foil}, false)`,
    })
    .from(cards)
    .leftJoin(userCardStatus, eq(cards.id, userCardStatus.cardId))
    .where(where)
    .orderBy(orderFn(column), asc(cards.collectorNumber))
    .limit(PAGE_SIZE)
    .offset(offset);

  const countQuery = db
    .select({ count: sql<number>`count(*)` })
    .from(cards)
    .leftJoin(userCardStatus, eq(cards.id, userCardStatus.cardId))
    .where(where);

  const [rows, countResult] = await Promise.all([rowsQuery, countQuery]);

  const items: CardWithStatus[] = rows.map((row) => ({
    ...row.card,
    owned: row.owned,
    foil: row.foil,
  }));

  const total = Number(countResult[0]?.count ?? 0);

  return { items, total, page: filters.page, pageSize: PAGE_SIZE };
}

export async function getLastSyncedAt() {
  const [row] = await db
    .select({ syncedAtEpoch: sql<number | null>`extract(epoch from max(${cards.syncedAt}))` })
    .from(cards);
  return row?.syncedAtEpoch ? new Date(row.syncedAtEpoch * 1000) : null;
}

export async function getCollectionSummary() {
  const [row] = await db
    .select({
      total: sql<number>`count(*)`,
      owned: sql<number>`count(*) filter (where ${userCardStatus.owned} = true)`,
      foil: sql<number>`count(*) filter (where ${userCardStatus.foil} = true)`,
    })
    .from(cards)
    .leftJoin(userCardStatus, eq(cards.id, userCardStatus.cardId));

  return {
    total: Number(row?.total ?? 0),
    owned: Number(row?.owned ?? 0),
    foil: Number(row?.foil ?? 0),
  };
}

export async function getFilterOptions() {
  const [setRows, rarityRows, typeRows, domainRows, tagRows, energyRows] =
    await Promise.all([
      db
        .select({ setId: sets.setId, name: sets.name })
        .from(sets)
        .orderBy(asc(sets.publishedOn)),
      db
        .selectDistinct({ rarity: cards.rarity })
        .from(cards)
        .where(sql`${cards.rarity} is not null`)
        .orderBy(asc(cards.rarity)),
      db
        .selectDistinct({ type: cards.type })
        .from(cards)
        .where(sql`${cards.type} is not null`)
        .orderBy(asc(cards.type)),
      db.execute<{ domain: string }>(
        sql`select distinct unnest(${cards.domain}) as domain from ${cards} order by domain`,
      ),
      db.execute<{ tag: string }>(
        sql`select distinct unnest(${cards.tags}) as tag from ${cards} order by tag`,
      ),
      db
        .selectDistinct({ energy: cards.energy })
        .from(cards)
        .where(sql`${cards.energy} is not null`)
        .orderBy(asc(cards.energy)),
    ]);

  return {
    sets: setRows,
    rarities: rarityRows.map((r) => r.rarity!).filter(Boolean),
    types: typeRows.map((r) => r.type!).filter(Boolean),
    domains: domainRows.rows.map((r) => r.domain),
    tags: tagRows.rows.map((r) => r.tag),
    energies: energyRows.map((r) => r.energy!).filter((e) => e !== null),
  };
}

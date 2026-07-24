import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const sets = pgTable("sets", {
  setId: text("set_id").primaryKey(),
  name: text("name").notNull(),
  cardCount: integer("card_count").notNull().default(0),
  publishedOn: timestamp("published_on", { mode: "date" }),
});

export const cards = pgTable(
  "cards",
  {
    id: text("id").primaryKey(),
    riftboundId: text("riftbound_id").notNull(),
    name: text("name").notNull(),
    cleanName: text("clean_name").notNull(),
    collectorNumber: integer("collector_number").notNull(),
    setId: text("set_id")
      .notNull()
      .references(() => sets.setId),
    setLabel: text("set_label").notNull(),
    type: text("type"),
    supertype: text("supertype"),
    rarity: text("rarity"),
    domain: text("domain").array().notNull().default([]),
    tags: text("tags").array().notNull().default([]),
    energy: integer("energy"),
    might: integer("might"),
    power: integer("power"),
    textPlain: text("text_plain"),
    flavourText: text("flavour_text"),
    imageUrl: text("image_url"),
    artist: text("artist"),
    orientation: text("orientation"),
    alternateArt: boolean("alternate_art").notNull().default(false),
    signature: boolean("signature").notNull().default(false),
    overnumbered: boolean("overnumbered").notNull().default(false),
    updatedOn: timestamp("updated_on", { mode: "date" }),
    syncedAt: timestamp("synced_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    index("cards_set_id_idx").on(table.setId),
    index("cards_rarity_idx").on(table.rarity),
    index("cards_type_idx").on(table.type),
    index("cards_collector_number_idx").on(table.collectorNumber),
  ],
);

export const userCardStatus = pgTable("user_card_status", {
  cardId: text("card_id")
    .primaryKey()
    .references(() => cards.id, { onDelete: "cascade" }),
  owned: boolean("owned").notNull().default(false),
  foil: boolean("foil").notNull().default(false),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export type Card = typeof cards.$inferSelect;
export type Set = typeof sets.$inferSelect;
export type UserCardStatus = typeof userCardStatus.$inferSelect;

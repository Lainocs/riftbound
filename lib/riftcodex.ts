import { z } from "zod";

const BASE_URL = "https://api.riftcodex.com";
const PAGE_SIZE = 100;

export const riftcodexCardSchema = z.object({
  id: z.string(),
  name: z.string(),
  riftbound_id: z.string(),
  collector_number: z.number(),
  attributes: z.object({
    energy: z.number().nullable(),
    might: z.number().nullable(),
    power: z.number().nullable(),
  }),
  classification: z.object({
    type: z.string().nullable(),
    supertype: z.string().nullable(),
    rarity: z.string().nullable(),
    domain: z.array(z.string()).nullable().default([]),
  }),
  text: z.object({
    rich: z.string().nullable(),
    plain: z.string().nullable(),
    flavour: z.string().nullable(),
  }),
  set: z.object({
    set_id: z.string(),
    label: z.string(),
  }),
  media: z.object({
    image_url: z.string().nullable(),
    artist: z.string().nullable(),
  }),
  tags: z.array(z.string()).nullable().default([]),
  orientation: z.string().nullable(),
  metadata: z.object({
    clean_name: z.string().nullable(),
    updated_on: z.string().nullable(),
    alternate_art: z.boolean().nullable().default(false),
    overnumbered: z.boolean().nullable().default(false),
    signature: z.boolean().nullable().default(false),
  }),
});

export const riftcodexSetSchema = z.object({
  id: z.string(),
  name: z.string(),
  set_id: z.string(),
  card_count: z.number().nullable().default(0),
  published_on: z.string().nullable(),
});

function paginatedSchema<T extends z.ZodTypeAny>(item: T) {
  return z.object({
    items: z.array(item),
    total: z.number(),
    page: z.number(),
    size: z.number(),
    pages: z.number(),
  });
}

export type RiftcodexCard = z.infer<typeof riftcodexCardSchema>;
export type RiftcodexSet = z.infer<typeof riftcodexSetSchema>;

async function fetchAllPages<T extends z.ZodTypeAny>(
  path: string,
  itemSchema: T,
): Promise<z.infer<T>[]> {
  const schema = paginatedSchema(itemSchema);
  const results: z.infer<T>[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const url = `${BASE_URL}${path}?page=${page}&size=${PAGE_SIZE}`;
    const res = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
      },
    });
    if (!res.ok) {
      throw new Error(`Riftcodex API error ${res.status} on ${url}`);
    }
    const json = await res.json();
    const parsed = schema.parse(json);
    results.push(...parsed.items);
    totalPages = parsed.pages;
    page += 1;
  } while (page <= totalPages);

  return results;
}

export function fetchAllCards() {
  return fetchAllPages("/cards", riftcodexCardSchema);
}

export function fetchAllSets() {
  return fetchAllPages("/sets", riftcodexSetSchema);
}

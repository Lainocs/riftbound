import "dotenv/config";

import { syncCatalog } from "../lib/sync-catalog";

syncCatalog()
  .then(({ setsCount, cardsCount }) => {
    console.log(`Synced ${setsCount} sets and ${cardsCount} cards.`);
    process.exit(0);
  })
  .catch((err) => {
    console.error("Catalog sync failed:", err);
    process.exit(1);
  });

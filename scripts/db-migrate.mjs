// Applique les migrations versionnées du dossier drizzle/. Lancé au déploiement, avant la mise en ligne.
//   node scripts/db-migrate.mjs             applique les migrations en attente
//   node scripts/db-migrate.mjs --pending   affiche leur nombre, sans rien modifier
// Une migration qui supprime des données est refusée, sauf si son fichier contient « -- destructif-confirmé ».
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const FOLDER = "./drizzle";
const DESTRUCTIVE = /\b(drop\s+(table|column|schema)|truncate|delete\s+from)\b/i;
const pendingOnly = process.argv.includes("--pending");

const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!connectionString) fail("DATABASE_URL (ou POSTGRES_URL) manquante");

const read = (file) => readFileSync(`${FOLDER}/${file}`, "utf8");
const journal = JSON.parse(read("meta/_journal.json")).entries;
const pool = new pg.Pool({ connectionString, max: 1 });
const query = async (text, values) => (await pool.query(text, values)).rows;

try {
  let last = await lastApplied();
  if (!last && (await matchesInitialSchema())) {
    // Base créée avant les migrations (drizzle-kit push) : la première est déjà en place.
    if (!pendingOnly) await recordInitial();
    last = journal[0].when;
  }

  const pending = journal.filter((entry) => entry.when > last);
  if (pendingOnly) {
    console.log(pending.length);
  } else if (pending.length === 0) {
    console.log("Migrations : rien à appliquer.");
  } else {
    for (const { tag } of pending) {
      const sql = read(`${tag}.sql`);
      const statements = sql.replace(/--(?!>).*$/gm, "");
      if (DESTRUCTIVE.test(statements) && !/--\s*destructif-confirmé/.test(sql)) {
        fail(`${tag} supprime des données. Relis-la, puis ajoute la ligne « -- destructif-confirmé » si c'est voulu.`);
      }
    }
    await migrate(drizzle(pool), { migrationsFolder: FOLDER });
    console.log(`Migrations appliquées : ${pending.map((entry) => entry.tag).join(", ")}`);
  }
} finally {
  await pool.end();
}

function fail(message) {
  console.error(`Migrations : ${message}`);
  process.exit(1);
}

async function lastApplied() {
  const [{ found }] = await query("select to_regclass('drizzle.__drizzle_migrations') is not null as found");
  if (!found) return 0;
  const [{ max }] = await query("select max(created_at) as max from drizzle.__drizzle_migrations");
  return Number(max ?? 0);
}

// Base vide : false (la migration initiale la créera). Base complète : true. Entre les deux : arrêt.
async function matchesInitialSchema() {
  const snapshot = JSON.parse(read("meta/0000_snapshot.json"));
  const expected = Object.values(snapshot.tables).flatMap((table) =>
    Object.values(table.columns).map((column) => `${table.name}.${column.name}`),
  );
  const rows = await query(
    "select table_name || '.' || column_name as name from information_schema.columns where table_schema = 'public'",
  );
  const present = new Set(rows.map((row) => row.name));
  const missing = expected.filter((name) => !present.has(name));
  if (missing.length === 0) return true;
  if (missing.length === expected.length) return false;
  return fail(`la base ne correspond pas à la migration initiale, colonnes absentes : ${missing.join(", ")}`);
}

async function recordInitial() {
  const { tag, when } = journal[0];
  await query("create schema if not exists drizzle");
  await query(
    "create table if not exists drizzle.__drizzle_migrations (id serial primary key, hash text not null, created_at bigint)",
  );
  await query("insert into drizzle.__drizzle_migrations (hash, created_at) values ($1, $2)", [
    createHash("sha256").update(read(`${tag}.sql`)).digest("hex"),
    when,
  ]);
  console.log(`Migrations : base existante reconnue, ${tag} marquée comme appliquée.`);
}

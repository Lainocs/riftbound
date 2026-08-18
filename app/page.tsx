import { CardGrid } from "@/components/card-grid";
import { FilterBar } from "@/components/filter-bar";
import { RefreshCatalogButton } from "@/components/refresh-catalog-button";
import {
  getCards,
  getCollectionSummary,
  getFilterOptions,
  getLastSyncedAt,
  type CardFilters,
  type CollectionStatus,
  type SortDir,
  type SortField,
} from "@/lib/db/queries";

export const dynamic = "force-dynamic";

const STATUS_VALUES: CollectionStatus[] = ["all", "owned", "missing", "foil"];
const SORT_VALUES: SortField[] = ["name", "collector_number", "rarity", "energy"];

function parseFilters(params: Record<string, string | string[] | undefined>): CardFilters {
  const get = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const status = get("status");
  const sort = get("sort");
  const dir = get("dir");
  const energyRaw = get("energy");
  const pageRaw = get("page");

  return {
    status: STATUS_VALUES.includes(status as CollectionStatus)
      ? (status as CollectionStatus)
      : "all",
    rarity: get("rarity") || undefined,
    setId: get("setId") || undefined,
    domain: get("domain") || undefined,
    tag: get("tag") || undefined,
    type: get("type") || undefined,
    energy: energyRaw ? Number(energyRaw) : undefined,
    q: get("q") || undefined,
    sort: SORT_VALUES.includes(sort as SortField) ? (sort as SortField) : "collector_number",
    dir: dir === "desc" ? ("desc" as SortDir) : ("asc" as SortDir),
    page: pageRaw ? Math.max(1, Number(pageRaw) || 1) : 1,
  };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await searchParams;
  const filters = parseFilters(resolvedParams);

  const [{ items, total, page, pageSize }, filterOptions, summary, lastSyncedAt] = await Promise.all([
    getCards(filters),
    getFilterOptions(),
    getCollectionSummary(),
    getLastSyncedAt(),
  ]);

  const progressPct = summary.total ? Math.round((summary.owned / summary.total) * 100) : 0;
  const lastSyncedLabel = lastSyncedAt
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(lastSyncedAt)
    : null;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Riftbound <span className="text-accent-strong">Collection</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            {summary.owned.toLocaleString("fr-FR")} / {summary.total.toLocaleString("fr-FR")} cartes possédées
            {summary.foil > 0 && <> · {summary.foil.toLocaleString("fr-FR")} foil</>}
          </p>
        </div>
        <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-surface-raised">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-strong to-accent-violet transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <RefreshCatalogButton lastSyncedAt={lastSyncedLabel} />
      </header>

      <FilterBar options={filterOptions} />

      <CardGrid items={items} total={total} page={page} pageSize={pageSize} />
    </div>
  );
}

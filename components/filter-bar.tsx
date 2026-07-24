"use client";

import { useEffect, useState } from "react";

import { useQueryParams } from "./use-query-params";

export type FilterOptions = {
  sets: { setId: string; name: string }[];
  rarities: string[];
  types: string[];
  domains: string[];
  tags: string[];
  energies: number[];
};

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "Toutes" },
  { value: "owned", label: "Possédées" },
  { value: "missing", label: "Manquantes" },
  { value: "foil", label: "Foil uniquement" },
];

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "collector_number", label: "Numéro" },
  { value: "name", label: "Nom" },
  { value: "rarity", label: "Rareté" },
  { value: "energy", label: "Énergie" },
];

function selectClass(active: boolean) {
  return `rounded-lg border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-accent-strong ${
    active ? "border-accent-strong/60" : "border-border"
  }`;
}

export function FilterBar({ options }: { options: FilterOptions }) {
  const { searchParams, updateParams, isPending } = useQueryParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  useEffect(() => {
    const current = searchParams.get("q") ?? "";
    if (query === current) return;
    const timeout = setTimeout(() => {
      updateParams({ q: query || undefined }, { resetPage: true });
    }, 350);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const status = searchParams.get("status") ?? "all";
  const rarity = searchParams.get("rarity") ?? "";
  const setId = searchParams.get("setId") ?? "";
  const domain = searchParams.get("domain") ?? "";
  const tag = searchParams.get("tag") ?? "";
  const type = searchParams.get("type") ?? "";
  const energy = searchParams.get("energy") ?? "";
  const sort = searchParams.get("sort") ?? "collector_number";
  const dir = searchParams.get("dir") ?? "asc";

  const hasActiveFilters =
    status !== "all" || rarity || setId || domain || tag || type || energy || query;

  return (
    <div
      className={`sticky top-0 z-20 -mx-4 border-b border-border/80 bg-background/80 px-4 py-4 backdrop-blur-md transition-opacity sm:-mx-6 sm:px-6 ${
        isPending ? "opacity-70" : "opacity-100"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une carte…"
          className={`${selectClass(!!query)} w-full sm:w-56`}
        />

        <select
          value={status}
          onChange={(e) =>
            updateParams({ status: e.target.value === "all" ? undefined : e.target.value }, { resetPage: true })
          }
          className={selectClass(status !== "all")}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={rarity}
          onChange={(e) => updateParams({ rarity: e.target.value || undefined }, { resetPage: true })}
          className={selectClass(!!rarity)}
        >
          <option value="">Toute rareté</option>
          {options.rarities.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={setId}
          onChange={(e) => updateParams({ setId: e.target.value || undefined }, { resetPage: true })}
          className={selectClass(!!setId)}
        >
          <option value="">Tous les sets</option>
          {options.sets.map((s) => (
            <option key={s.setId} value={s.setId}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={domain}
          onChange={(e) => updateParams({ domain: e.target.value || undefined }, { resetPage: true })}
          className={selectClass(!!domain)}
        >
          <option value="">Toute région</option>
          {options.domains.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={tag}
          onChange={(e) => updateParams({ tag: e.target.value || undefined }, { resetPage: true })}
          className={selectClass(!!tag)}
        >
          <option value="">Tout champion / mot-clé</option>
          {options.tags.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => updateParams({ type: e.target.value || undefined }, { resetPage: true })}
          className={selectClass(!!type)}
        >
          <option value="">Tout type</option>
          {options.types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={energy}
          onChange={(e) => updateParams({ energy: e.target.value || undefined }, { resetPage: true })}
          className={selectClass(!!energy)}
        >
          <option value="">Toute énergie</option>
          {options.energies.map((e) => (
            <option key={e} value={e}>
              {e} énergie
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className={selectClass(false)}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => updateParams({ dir: dir === "asc" ? "desc" : "asc" })}
            className={`${selectClass(false)} cursor-pointer`}
            title={dir === "asc" ? "Croissant" : "Décroissant"}
          >
            {dir === "asc" ? "↑ Asc" : "↓ Desc"}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                updateParams(
                  {
                    q: undefined,
                    status: undefined,
                    rarity: undefined,
                    setId: undefined,
                    domain: undefined,
                    tag: undefined,
                    type: undefined,
                    energy: undefined,
                  },
                  { resetPage: true },
                );
              }}
              className="rounded-lg border border-border px-3 py-2 text-sm text-muted transition-colors hover:border-danger/60 hover:text-danger"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

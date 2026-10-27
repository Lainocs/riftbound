"use client";

import { startTransition, useOptimistic } from "react";

import { toggleOwned } from "@/app/actions";
import type { CardWithStatus } from "@/lib/db/queries";

import { Card } from "./card";
import { useQueryParams } from "./use-query-params";

type ToggleAction = { cardId: string; value: boolean };

function applyToggle(items: CardWithStatus[], action: ToggleAction) {
  return items.map((card) => (card.id === action.cardId ? { ...card, owned: action.value } : card));
}

export function CardGrid({
  items,
  total,
  page,
  pageSize,
}: {
  items: CardWithStatus[];
  total: number;
  page: number;
  pageSize: number;
}) {
  const [optimisticItems, applyOptimistic] = useOptimistic(items, applyToggle);
  const { updateParams, isPending } = useQueryParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function handleToggle(cardId: string, value: boolean) {
    startTransition(async () => {
      applyOptimistic({ cardId, value });
      await toggleOwned(cardId, value);
    });
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-24 text-center text-muted">
        <p className="text-lg font-medium text-foreground">Aucune carte ne correspond à ces filtres</p>
        <p className="text-sm">Essaie d&apos;élargir tes critères de recherche.</p>
      </div>
    );
  }

  return (
    <div className={`transition-opacity duration-200 ${isPending ? "opacity-60" : "opacity-100"}`}>
      <div className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {optimisticItems.map((card) => (
          <Card key={card.id} card={card} onToggleOwned={(value) => handleToggle(card.id, value)} />
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border py-6 text-sm text-muted">
        <span>
          {total.toLocaleString("fr-FR")} carte{total > 1 ? "s" : ""} · page {page} / {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => updateParams({ page: page - 1 })}
            className="cursor-pointer rounded-lg border border-border px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Précédent
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => updateParams({ page: page + 1 })}
            className="cursor-pointer rounded-lg border border-border px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Suivant →
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { startTransition, useOptimistic } from "react";

import { toggleCardStatus } from "@/app/actions";
import type { CardWithStatus } from "@/lib/db/queries";
import { getFoilEligibility } from "@/lib/foil-rules";

import { Card } from "./card";
import { useQueryParams } from "./use-query-params";

type ToggleAction = { cardId: string; field: "owned" | "foil"; value: boolean };

function applyToggle(items: CardWithStatus[], action: ToggleAction) {
  return items.map((card) => {
    if (card.id !== action.cardId) return card;
    const eligibility = getFoilEligibility(card);

    if (eligibility === "never") {
      return { ...card, owned: action.field === "owned" ? action.value : card.owned, foil: false };
    }
    if (eligibility === "always") {
      return { ...card, owned: action.value, foil: action.value };
    }
    if (action.field === "owned") {
      return { ...card, owned: action.value, foil: action.value ? card.foil : false };
    }
    return { ...card, foil: action.value, owned: action.value ? true : card.owned };
  });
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

  function handleToggle(cardId: string, field: "owned" | "foil", value: boolean) {
    startTransition(async () => {
      applyOptimistic({ cardId, field, value });
      await toggleCardStatus(cardId, field, value);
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
          <Card key={card.id} card={card} onToggle={(field, value) => handleToggle(card.id, field, value)} />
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

"use client";

import { useState } from "react";

import { finalizeRefresh, refreshCardsBatch, refreshSets } from "@/app/actions";
import { fetchAllCards, fetchAllSets } from "@/lib/riftcodex";

const BATCH_SIZE = 150;

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

type Status =
  | { kind: "idle" }
  | { kind: "downloading" }
  | { kind: "uploading"; done: number; total: number }
  | { kind: "success"; setsCount: number; cardsCount: number }
  | { kind: "error"; message: string };

export function RefreshCatalogButton({ lastSyncedAt }: { lastSyncedAt: string | null }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleRefresh() {
    setStatus({ kind: "downloading" });
    try {
      const [remoteSets, remoteCards] = await Promise.all([fetchAllSets(), fetchAllCards()]);

      await refreshSets(remoteSets);

      const batches = chunk(remoteCards, BATCH_SIZE);
      for (let i = 0; i < batches.length; i++) {
        setStatus({ kind: "uploading", done: i * BATCH_SIZE, total: remoteCards.length });
        await refreshCardsBatch(batches[i]);
      }

      await finalizeRefresh();
      setStatus({ kind: "success", setsCount: remoteSets.length, cardsCount: remoteCards.length });
      setTimeout(() => setStatus({ kind: "idle" }), 4000);
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : String(error) });
    }
  }

  const isBusy = status.kind === "downloading" || status.kind === "uploading";

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleRefresh}
        disabled={isBusy}
        className="cursor-pointer rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-foreground transition-colors hover:border-accent-strong/60 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isBusy ? "Actualisation…" : "↻ Actualiser le catalogue"}
      </button>

      {status.kind === "downloading" && (
        <span className="text-xs text-muted">Récupération depuis Riftcodex…</span>
      )}
      {status.kind === "uploading" && (
        <span className="text-xs text-muted">
          Enregistrement… {Math.min(status.done, status.total)}/{status.total} cartes
        </span>
      )}
      {status.kind === "success" && (
        <span className="text-xs text-accent-strong">
          {status.setsCount} sets · {status.cardsCount} cartes à jour
        </span>
      )}
      {status.kind === "error" && (
        <span className="text-xs text-danger">Échec : {status.message}</span>
      )}
      {status.kind === "idle" && lastSyncedAt && (
        <span className="text-xs text-muted">Dernière sync : {lastSyncedAt}</span>
      )}
    </div>
  );
}

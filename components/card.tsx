"use client";

import Image from "next/image";
import { useRef } from "react";

import type { CardWithStatus } from "@/lib/db/queries";
import { getFoilEligibility } from "@/lib/foil-rules";

const MAX_TILT = 14;

export function Card({
  card,
  onToggle,
}: {
  card: CardWithStatus;
  onToggle: (field: "owned" | "foil", value: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const foilEligibility = getFoilEligibility(card);
  const showFoilShimmer = foilEligibility !== "never" && card.foil;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rx = (px - 0.5) * MAX_TILT * 2;
    const ry = (0.5 - py) * MAX_TILT * 2;

    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--scale", "1.05");
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    el.classList.add("is-hovering");
  }

  function handlePointerLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--scale", "1");
    el.classList.remove("is-hovering");
  }

  return (
    <div className="card-tilt-wrapper animate-fade-in">
      <div
        ref={ref}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="card-tilt group relative overflow-hidden rounded-xl border border-border bg-surface"
      >
        <div className="relative aspect-[744/1039] w-full">
          {card.imageUrl ? (
            <Image
              src={card.imageUrl}
              alt={card.name}
              fill
              sizes="(min-width: 1280px) 220px, (min-width: 768px) 25vw, 45vw"
              className="object-cover"
              draggable={false}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-surface-raised text-sm text-muted">
              {card.name}
            </div>
          )}
          {showFoilShimmer && <div className="foil-overlay" />}

          <div className="info-caption pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-8 opacity-0 transition-opacity duration-200">
            <p className="truncate text-sm font-medium text-foreground">{card.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
              <span>{card.setLabel}</span>
              <span aria-hidden>·</span>
              <span>#{card.collectorNumber}</span>
              <span aria-hidden>·</span>
              <span>{card.rarity}</span>
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 border-t border-border bg-surface p-2">
          <button
            type="button"
            onClick={() => onToggle("owned", !card.owned)}
            className={`flex-1 cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
              card.owned
                ? "bg-accent-strong/20 text-accent-strong"
                : "bg-white/5 text-muted hover:bg-white/10"
            }`}
          >
            {card.owned ? "Possédée" : "Manquante"}
          </button>

          {foilEligibility === "toggleable" && (
            <button
              type="button"
              onClick={() => onToggle("foil", !card.foil)}
              className={`cursor-pointer rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                card.foil ? "bg-white/10" : "bg-white/5 text-muted hover:bg-white/10"
              }`}
            >
              <span className={card.foil ? "foil-badge" : ""}>Foil</span>
            </button>
          )}

          {foilEligibility === "always" && (
            <span
              title="Toujours foil (tirage booster)"
              className="rounded-md bg-white/10 px-2 py-1.5 text-xs font-semibold"
            >
              <span className="foil-badge">Foil</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

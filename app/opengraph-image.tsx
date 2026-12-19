import { ImageResponse } from "next/og";

export const alt = "Riftbound Collection, Suivi de collection de cartes Riftbound.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#05060a", color: "#e8ecf7", padding: 72 }}>
        <div style={{ fontSize: 32, opacity: 0.6 }}>riftbound.lainocs.fr</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 110, lineHeight: 1.05, display: "flex" }}>Riftbound Collection</div>
          <div style={{ fontSize: 40, marginTop: 24, opacity: 0.75, display: "flex" }}>Suivi de collection de cartes Riftbound.</div>
        </div>
        <div style={{ width: 120, height: 8, background: "#38bdf8" }} />
      </div>
    ),
    size,
  );
}

import { ImageResponse } from "next/og";

export const alt = "VELMORA. | Everyday Beauty, Beautifully You";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #6E2F4F 0%, #4A2139 55%, #2E1424 100%)",
          color: "#F6EBDD",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 22, letterSpacing: 6, color: "#C9A462" }}>
          <div style={{ width: 56, height: 2, background: "#C9A462" }} />
          AI BEAUTY STUDIO · MAKEUP · SKINCARE · HAIR · BODY
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 700, letterSpacing: 18 }}>
            VELMORA<span style={{ color: "#C9A462" }}>.</span>
          </div>
          <div style={{ marginTop: 18, fontSize: 44, fontStyle: "italic", color: "#F2DCE4" }}>
            Everyday beauty, beautifully you.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#E8D3C4" }}>
          <span>Clean formulas · Every shade · Free delivery over ₹499</span>
          <span style={{ color: "#C9A462" }}>velmora</span>
        </div>
      </div>
    ),
    size,
  );
}

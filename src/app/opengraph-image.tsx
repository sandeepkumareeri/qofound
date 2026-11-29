import { ImageResponse } from "next/og";

export const alt = "Qofound — Believe First. Own First.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0E3B2C",
          padding: "72px 80px",
          color: "#FAF8F3",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: "#FAF8F3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#0E3B2C",
                fontSize: 40,
                fontWeight: 700,
              }}
            >
              Q
            </div>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>Qofound</div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#E2B85C",
              border: "2px solid rgba(226,184,92,0.5)",
              borderRadius: 999,
              padding: "10px 22px",
            }}
          >
            Cohort 01 · Now open
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 112, lineHeight: 1.0, letterSpacing: -4, fontWeight: 600 }}>
            Believe First.
          </div>
          <div
            style={{ display: "flex", fontSize: 112, lineHeight: 1.0, letterSpacing: -4, fontWeight: 600, color: "#E2B85C" }}
          >
            Own First.
          </div>
          <div style={{ display: "flex", marginTop: 30, fontSize: 30, color: "rgba(250,248,243,0.75)" }}>
            Discover promising companies early — and be there from the start.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
            color: "rgba(250,248,243,0.6)",
            borderTop: "1px solid rgba(250,248,243,0.18)",
            paddingTop: 26,
          }}
        >
          <div style={{ display: "flex" }}>For founders &amp; early believers</div>
          <div style={{ display: "flex" }}>Free · Open source · Legally permitted structures only</div>
        </div>
      </div>
    ),
    { ...size }
  );
}

import { ImageResponse } from "next/og";

export const alt =
  "BikriChat Nepal - Facebook, Instagram & WhatsApp Automation for E-Commerce";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(135deg, #022c22 0%, #064e3b 50%, #020617 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 60,
              height: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 16,
              background: "#10b981",
              color: "#022c22",
              fontSize: 34,
              fontWeight: 800,
            }}
          >
            B
          </div>
          <div style={{ display: "flex", fontSize: 36, fontWeight: 800, letterSpacing: -1 }}>
            <span>Bikri</span>
            <span style={{ color: "#34d399" }}>Chat</span>
            <span style={{ marginLeft: 12, fontSize: 22, color: "#a7f3d0", fontWeight: 600 }}>
              Nepal
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 980 }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: 999,
              background: "rgba(16, 185, 129, 0.2)",
              border: "1px solid rgba(52, 211, 153, 0.4)",
              color: "#6ee7b7",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            Facebook | Instagram | WhatsApp Automation
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 58,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: -1.5,
              color: "#ffffff",
            }}
          >
            Turn PP Comments, DMs &amp; Carts Into Repeat Sales
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              lineHeight: 1.4,
              color: "#cbd5e1",
            }}
          >
            Self-serve automation with Romanized Nepali triggers, 14-day free trials, and NPR billing.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148, 163, 184, 0.25)",
            paddingTop: 24,
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          <div style={{ display: "flex", color: "#34d399", fontWeight: 700 }}>
            bikrichat.sajedar.com
          </div>
          <div style={{ display: "flex" }}>Part of Sajedar.com</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

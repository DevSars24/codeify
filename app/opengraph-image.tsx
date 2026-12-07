import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} — AI-powered coding practice`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card, generated at build time so no image asset is needed. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#0b0d0e",
          backgroundImage:
            "radial-gradient(circle at 12% 0%, rgba(169,149,114,0.28), transparent 45%), radial-gradient(circle at 95% 30%, rgba(119,149,138,0.24), transparent 42%)",
          color: "#f4f1e9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              border: "2px solid rgba(201,208,190,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              color: "#c9d0be",
            }}
          >
            {"</>"}
          </div>
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.5 }}>{siteConfig.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: -2.5, maxWidth: 980 }}>
            Get better at the parts of code that take practice.
          </div>
          <div style={{ fontSize: 30, color: "#a1a39a", maxWidth: 900, lineHeight: 1.35 }}>
            DSA arena, project labs and instant AI code review in 11 languages.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 24, color: "#c9d0be" }}>
          {["DSA Arena", "AI Code Review", "Live Contests", "Engineering Journal"].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 999,
                border: "1px solid rgba(239,236,224,0.2)",
                backgroundColor: "rgba(23,26,24,0.7)",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}

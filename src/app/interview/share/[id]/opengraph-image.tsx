import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { zarinaOrbStyle } from "@/components/interview/zarina";
import { sharedReport } from "@/lib/interview/shared-report";
import { OG_SIZE } from "@/lib/og-card";

// VI-32, AQ-1: the picture LinkedIn shows for a shared score card, and the one "Download image" saves.
// Satori needs literal colours and ttf fonts, so this file is the one place with hex values.
export const alt = "An AI mock interview score card on Xplaind";
export const size = OG_SIZE;
export const contentType = "image/png";

// Read on first draw, never at module load (see src/lib/og-card.tsx). Shipped by next.config.ts.
let files: { logo: string | null; bold: Buffer | null; regular: Buffer | null } | undefined;
function read(...parts: string[]): Buffer | null {
  try {
    return fs.readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), ...parts));
  } catch {
    return null;
  }
}
function assets() {
  if (!files) {
    const logo = read("public", "brand", "xplaind-wordmark-dark.png");
    files = {
      logo: logo && `data:image/png;base64,${logo.toString("base64")}`,
      bold: read("src", "fonts", "cabinet-grotesk-800.ttf"),
      regular: read("src", "fonts", "cabinet-grotesk-500.ttf"),
    };
  }
  return files;
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const shared = await sharedReport((await params).id);
  const { logo, bold, regular } = assets();
  const fonts = [
    ...(bold ? [{ name: "Cabinet Grotesk", data: bold, weight: 800 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: "Cabinet Grotesk", data: regular, weight: 500 as const, style: "normal" as const }] : []),
  ];
  const skills = shared?.card.skills.slice(0, 3) ?? [];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "#061f22",
          color: "#ffffff",
          fontFamily: "Cabinet Grotesk",
          fontWeight: 500,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img tags */}
          {logo ? <img src={logo} alt="" width={203} height={32} /> : <div style={{ fontSize: 28, fontWeight: 800 }}>XPLAIND</div>}
          <div style={zarinaOrbStyle(120)} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: skills.length ? 500 : 1000 }}>
            <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1 }}>{shared?.role ?? "AI mock interview"}</div>
            {shared && (
              <div style={{ display: "flex", alignItems: "flex-end", marginTop: 8 }}>
                <div style={{ fontSize: 160, fontWeight: 800, lineHeight: 1, color: "#d9b26a", letterSpacing: -4 }}>{String(shared.card.score)}</div>
                <div style={{ fontSize: 48, lineHeight: 1, color: "rgba(255,255,255,0.6)", marginLeft: 8, marginBottom: 18 }}>/100</div>
              </div>
            )}
            {shared?.card.verdict && <div style={{ fontSize: 32, fontWeight: 800, color: "#7fd1c7", marginTop: 4 }}>{shared.card.verdict}</div>}
          </div>
          {skills.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 520, paddingBottom: 8 }}>
              {skills.map((k) => (
                <div key={k.name} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ fontSize: 24 }}>{k.name}</div>
                  <div style={{ display: "flex", width: 520, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.15)" }}>
                    <div style={{ width: Math.round((Math.max(0, Math.min(5, k.score)) / 5) * 520), height: 12, borderRadius: 6, background: "#7fd1c7" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ fontSize: 24, color: "rgba(255,255,255,0.7)" }}>Practice interview with an AI interviewer · xplaind.app</div>
      </div>
    ),
    { ...OG_SIZE, ...(fonts.length ? { fonts } : {}) },
  );
}

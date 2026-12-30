// SE-6: the picture a shared Xplaind link shows on WhatsApp, LinkedIn and X.
import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { zarinaOrbStyle } from "@/components/interview/zarina";

// The official wordmark and the heading font, read the first time a share image is drawn, never when the module loads.
// The root share image is part of every page's metadata, so a read at load time ran on every
// dynamic page (such as /dashboard) and crashed it on Vercel when the file was not shipped there.
// If a file is ever missing, the card is drawn without it instead of failing.
const read = (...parts: string[]): Buffer | null => {
  try {
    return fs.readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), ...parts));
  } catch {
    return null;
  }
};
let files: { logo: string | null; heading: Buffer | null; text: Buffer | null } | undefined;
function assets() {
  if (!files) {
    const logo = read("public", "brand", "xplaind-wordmark-dark.png");
    files = {
      logo: logo && `data:image/png;base64,${logo.toString("base64")}`,
      heading: read("src", "fonts", "cabinet-grotesk-800.ttf"),
      text: read("src", "fonts", "cabinet-grotesk-500.ttf"),
    };
  }
  return files;
}

export const OG_SIZE = { width: 1200, height: 630 };

/** SE-18: "Pick your job, see the roles that fit", as on the home page, for the main share picture. */
export type OgRoles = { job: string; roles: readonly { name: string; note: string }[] };

/** The longest interview questions are over 300 letters; five lines fit between the logo and the footer. */
export const shortTitle = (t: string) => (t.length <= 180 ? t : `${t.slice(0, 179).replace(/[\s,.;:]+\S*$/, "")}…`);

/** The home page's roles for software testing. Written here so the root picture, part of every page, loads no content; a test keeps them true. */
export const HOME_ROLES: OgRoles = {
  job: "Software testing",
  roles: [
    { name: "Generative AI & LLM Engineer", note: "Python · about 10 months" },
    { name: "AI Automation Specialist", note: "Light code · about 3 months" },
    { name: "AI Governance & Compliance", note: "No coding · about 3 months" },
  ],
};

// SE-18 (2026-12-30, owner): the brand's dark teal, white Cabinet Grotesk and the notebook grid, so a shared link looks
// like the site. AQ-1: `orb` draws Zarina's orb in the top-right corner, for the interview pages.
export function ogCard({ eyebrow, title, footer, orb = false, panel }: { eyebrow: string; title: string; footer: string; orb?: boolean; panel?: OgRoles }) {
  const { logo, heading, text } = assets();
  const line = "rgba(127, 209, 199, 0.07)";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#071a1d",
          backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
          backgroundSize: "42px 42px",
          color: "#ffffff",
          fontFamily: "Cabinet",
          fontWeight: 500,
        }}
      >
        {orb && <div style={{ ...zarinaOrbStyle(120), position: "absolute", top: 56, right: 72 }} />}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: panel ? 600 : "100%", padding: panel ? "64px 0 60px 64px" : "64px 72px 60px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img tags */}
            {logo ? <img src={logo} alt="" width={279} height={44} /> : <div style={{ fontSize: 38, fontWeight: 800 }}>XPLAIND</div>}
            {!panel && <div style={{ display: "flex", borderLeft: "2px solid #d9b26a", paddingLeft: 22, fontSize: 28, color: "#c9dad8" }}>{eyebrow}</div>}
          </div>
          <div style={{ whiteSpace: "pre-wrap", textWrap: panel ? "wrap" : "balance", fontSize: panel ? 82 : title.length > 100 ? 56 : title.length > 48 ? 72 : 88, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2, maxWidth: panel ? 560 : 1010 }}>{shortTitle(title)}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: panel ? 30 : 29, color: panel ? "#7fd1c7" : "#c9dad8" }}>
            {!panel && <div style={{ width: 14, height: 14, borderRadius: 7, background: "#d9b26a" }} />}
            <div style={{ display: "flex", maxWidth: 1000, textWrap: "balance" }}>{footer}</div>
          </div>
        </div>
        {panel && (
          <div style={{ position: "absolute", left: 640, top: 74, width: 488, height: 470, display: "flex", flexDirection: "column", padding: "28px 32px", borderRadius: 28, background: "#faf8f4", color: "#0a2e33", boxShadow: "14px 14px 0 #0e4a50" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25, color: "#3f5c60" }}>
              Your job
              <div style={{ display: "flex", padding: "8px 20px 10px", borderRadius: 99, background: "#0a2e33", color: "#ffffff" }}>{panel.job}</div>
            </div>
            <div style={{ display: "flex", marginTop: 24, fontSize: 25, color: "#3f5c60" }}>AI roles that fit you</div>
            {panel.roles.map((r, i) => (
              <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 15, paddingTop: 17, borderTop: "2px solid #dfe7e4" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: 46, height: 46, borderRadius: 23, background: i === 0 ? "#d9b26a" : "#dff1ee", fontSize: 25, fontWeight: 800 }}>{i + 1}</div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.7 }}>{r.name}</div>
                  <div style={{ fontSize: 23, color: "#3f5c60" }}>{r.note}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        ...(text ? [{ name: "Cabinet", data: text, weight: 500 as const }] : []),
        ...(heading ? [{ name: "Cabinet", data: heading, weight: 800 as const }] : []),
      ],
    },
  );
}

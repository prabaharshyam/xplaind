// VID-1: the YouTube cover image for a lesson video, 1280 x 720. Owner, 10 Dec: just the direct title and a subtitle
// that makes people click. Both come from video/public/youtube/<id>.json (cover_title, cover_sub).
//   npx remotion still Thumb out/youtube/what-is-ai.jpg --props='{"id":"what-is-ai"}' --frame=10
import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { Wordmark } from "./endings";
import { fontFaces } from "./Explainer";
import { C, FONT, SANS } from "./theme";

export type ThumbMeta = { cover_title: string; cover_sub: string };

export const Thumb = ({ meta }: { id: string; meta: ThumbMeta | null }) => {
  const [handle] = useState(() => delayRender("thumb fonts"));
  useEffect(() => {
    const faces = [
      new FontFace("Unbounded", `url(${staticFile("fonts/unbounded.woff2")})`, { weight: "200 900" }),
      new FontFace("Onest", `url(${staticFile("fonts/onest.woff2")})`, { weight: "100 900" }),
    ];
    Promise.all(faces.map((f) => f.load().then((x) => (document.fonts as unknown as { add: (y: FontFace) => void }).add(x)))).then(() => document.fonts.ready.then(() => continueRender(handle)));
  }, [handle]);
  if (!meta) return null;
  // Long titles step down a size so they always fit in three lines.
  const n = meta.cover_title.length;
  const size = n <= 16 ? 116 : n <= 26 ? 96 : 80;
  return (
    <AbsoluteFill style={{ background: "#fff", backgroundImage: `radial-gradient(circle, ${C.dot} 1.6px, transparent 2.2px)`, backgroundSize: "40px 40px" }}>
      <style>{fontFaces}</style>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 24, background: C.teal }} />
      <div style={{ position: "absolute", left: 88, right: 88, top: 0, bottom: 120, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.03em", color: C.ink, textWrap: "balance" }}>{meta.cover_title}</div>
        <div style={{ width: 120, height: 12, borderRadius: 6, background: C.teal, margin: "40px 0 30px" }} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, lineHeight: 1.2, color: C.teal, textWrap: "balance", maxWidth: 1050 }}>{meta.cover_sub}</div>
      </div>
      <div style={{ position: "absolute", left: 88, bottom: 56 }}>
        <Wordmark height={40} />
      </div>
    </AbsoluteFill>
  );
};

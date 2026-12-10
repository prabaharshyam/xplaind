// VID-1: the YouTube cover image for a lesson video, 1280 x 720 (YouTube's thumbnail size). One bold hook in two lines,
// one word in teal, a character on the right, the wordmark. Props come from video/youtube/<id>.json.
//   npx remotion still Thumb out/youtube/what-is-ai.jpg --props='{"id":"what-is-ai"}' --frame=45
import { Lottie, type LottieAnimationData } from "@remotion/lottie";
import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { Wordmark } from "./endings";
import { fontFaces } from "./Explainer";
import { C, FONT, SANS } from "./theme";

export type ThumbMeta = { hook: string[]; accent: string; lottie: string; tag: string };

export const Thumb = ({ meta }: { id: string; meta: ThumbMeta | null }) => {
  const [anim, setAnim] = useState<LottieAnimationData | null>(null);
  const [handle] = useState(() => delayRender("thumb lottie"));
  useEffect(() => {
    if (!meta) return;
    const font = new FontFace("Unbounded", `url(${staticFile("fonts/unbounded.woff2")})`, { weight: "200 900" });
    Promise.all([fetch(staticFile(`lottie/${meta.lottie}.json`)).then((r) => r.json()), font.load().then((f) => (document.fonts as unknown as { add: (x: FontFace) => void }).add(f))]).then(([j]) => {
      setAnim(j);
      document.fonts.ready.then(() => continueRender(handle));
    });
  }, [meta, handle]);
  if (!meta) return null;
  const word = (w: string, k: number) => (
    <span key={k} style={{ color: w.replace(/[^\w-]/g, "").toLowerCase() === meta.accent.toLowerCase() ? C.teal : C.ink }}>{w} </span>
  );
  return (
    <AbsoluteFill style={{ background: "#fff", backgroundImage: `radial-gradient(circle, ${C.dot} 1.6px, transparent 2.2px)`, backgroundSize: "40px 40px" }}>
      <style>{fontFaces}</style>
      <div style={{ position: "absolute", right: -60, top: 60, width: 640, height: 640, borderRadius: "50%", background: "rgba(14,124,116,0.10)" }} />
      {anim && <Lottie animationData={anim} style={{ position: "absolute", right: 10, top: 120, width: 520, height: 520 }} />}
      <div style={{ position: "absolute", left: 64, top: 64, padding: "10px 22px", borderRadius: 999, background: C.teal, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>{meta.tag}</div>
      <div style={{ position: "absolute", left: 64, top: 160, width: 760, fontFamily: FONT, fontWeight: 700, fontSize: 92, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
        {meta.hook.map((line, i) => (
          <div key={i}>{line.split(" ").map(word)}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 64, bottom: 56 }}>
        <Wordmark height={42} />
      </div>
    </AbsoluteFill>
  );
};

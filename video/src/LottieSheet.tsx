// VID-1: every character in the Lottie library on one frame, with its name, to choose from when writing a script.
//   npx remotion still LottieSheet out/lottie-sheet.png --frame=60
import { Lottie, type LottieAnimationData } from "@remotion/lottie";
import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { C, MONO } from "./theme";

export const LottieSheet = ({ names }: { names: string[] }) => {
  const [anims, setAnims] = useState<Record<string, LottieAnimationData>>({});
  const [handle] = useState(() => delayRender("lottie library"));
  useEffect(() => {
    Promise.all(names.map((n) => fetch(staticFile(`lottie/${n}.json`)).then((r) => r.json()).then((j) => [n, j] as const))).then((all) => {
      setAnims(Object.fromEntries(all));
      continueRender(handle);
    });
  }, [names, handle]);
  return (
    <AbsoluteFill style={{ background: "#fff", display: "flex", flexWrap: "wrap", padding: 30, gap: 20 }}>
      {names.map((n) => (
        <div key={n} style={{ width: 230, height: 270, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {anims[n] && <Lottie animationData={anims[n]} loop style={{ width: 220, height: 220 }} />}
          <div style={{ fontFamily: MONO, fontSize: 22, color: C.ink }}>{n}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

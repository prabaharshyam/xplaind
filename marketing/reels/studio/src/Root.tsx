import React from "react";
import { Composition, Still } from "remotion";
import { FPS, H, W } from "./theme";
import { Cover2, Cover2Props, Slide, SlideProps } from "./Stills";
import { Reel2, Reel2Props } from "./Reel2";
import sample from "../public/props/sample.json";

const e1 = sample as unknown as Reel2Props;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Reel2"
      component={Reel2 as unknown as React.FC<Record<string, unknown>>}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={Math.ceil(e1.duration * FPS)}
      defaultProps={e1 as unknown as Record<string, unknown>}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil((props as unknown as Reel2Props).duration * FPS) })}
    />
    <Still
      id="Cover2"
      component={Cover2 as unknown as React.FC<Record<string, unknown>>}
      width={W}
      height={H}
      defaultProps={{ day: 1, hook: e1.hook, title: e1.title, pillar: e1.pillar, promise: e1.promise, chapters: e1.chapters } satisfies Cover2Props}
    />
    <Still
      id="Slide"
      component={Slide as unknown as React.FC<Record<string, unknown>>}
      width={1080}
      height={1350}
      defaultProps={{ day: 1, title: "What is RAG", slides: [["Explained simply", "What is RAG?", "Swipe."], ["Step 1", "Search your documents first", "Then answer from what was found."]], index: 1 } satisfies SlideProps}
    />
  </>
);

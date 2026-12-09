import { Composition, staticFile } from "remotion";
import { Explainer, totalFrames } from "./Explainer";
import { type ExplainerData, FPS } from "./data";

/** VID-1: one composition; pass the lesson id as a prop (render with --props='{"id":"what-is-ai"}'). */
export const Root = () => (
  <Composition
    id="Explainer"
    component={Explainer}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={300}
    defaultProps={{ id: "embeddings", data: null as ExplainerData | null }}
    calculateMetadata={async ({ props }) => {
      const data: ExplainerData = await fetch(staticFile(`explainers/${props.id}.json`)).then((r) => r.json());
      return { durationInFrames: totalFrames(data), props: { ...props, data } };
    }}
  />
);

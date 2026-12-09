import { Composition, staticFile } from "remotion";
import { Explainer, totalFrames } from "./Explainer";
import { type ExplainerData, FPS } from "./data";
import type { Variant } from "./endings";

/** VID-1: one composition; pass the lesson id and the cut as props (--props='{"id":"embeddings","variant":"youtube"}'). */
export const Root = () => (
  <Composition
    id="Explainer"
    component={Explainer}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={300}
    defaultProps={{ id: "embeddings", variant: "platform" as Variant, data: null as ExplainerData | null }}
    calculateMetadata={async ({ props }) => {
      const data: ExplainerData = await fetch(staticFile(`explainers/${props.id}.json`)).then((r) => r.json());
      return { durationInFrames: totalFrames(data, props.variant), props: { ...props, data } };
    }}
  />
);

// HD-13 (owner, 2026-12-29: "a 3D animation which is relevant to the role"): each role's cover is a small 3D scene of its
// work, built from the solids in iso.tsx: an agent that stops at a gate before the refund, a hidden order that meets a wall,
// a bridge from a demo to a client. Every scene has two states. On /paths it finishes itself. On the role's own page (HD-14)
// it starts unfinished, and the visitor finishes it by making one decision from that job: Before shows until then, Win after.
// All eleven share one floor, one light and the brand's colours. Sand is the person or the choice that matters; rose is trouble.
// Decorative: the card and the question say everything in words, so the scene is aria-hidden.
import type { ReactNode } from "react";
import { at, Before, Block, Bob, Drop, Drum, Grow, INK, later, On, Pace, Packet, Person, Pop, Ripple, Shade, Slide, Stage, Tag, Win, Wire, Zone, type Material, type Pt } from "./iso";

const PAPER = "#fffdf8";
const ROSE = "#e0777d";
const MINT = "#8fdccf";
const line = { fill: "none", stroke: INK, strokeWidth: 2.25, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The AI itself: always the teal block, so it is the same thing in every scene. */
const AI = ({ at: p, w = 2.6, h = 1.5 }: { at: Pt; w?: number; h?: number }) => {
  const [x, y, z = 0] = p;
  return (
    <Block at={p} w={w} h={h} as="teal">
      <On side="left" at={[x, y + w / 2, z + h / 2]}>
        <text textAnchor="middle" y="8" fontSize="23" fontWeight="700" fill={PAPER} className="font-sans">AI</text>
      </On>
      <On side="top" at={[x, y, z + h]}>
        <path d="M0 -11C1.5 -3 3 -1.5 11 0C3 1.5 1.5 3 0 11C-1.5 3 -3 1.5 -11 0C-3 -1.5 -1.5 -3 0 -11Z" fill={MINT} />
      </On>
    </Block>
  );
};
/** Someone standing on their own plinth. */
const Someone = ({ at: [x, y], as }: { at: Pt; as?: Material }) => (
  <>
    <Block at={[x, y]} w={2.2} h={0.35} />
    <Person at={[x, y, 0.35]} as={as} />
  </>
);
const Lock = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    <path d="M-6 -3V-8a6 6 0 0 1 12 0V-3" {...line} strokeWidth={3} />
    <rect x="-9.5" y="-3" width="19" height="15" rx="4" fill={INK} />
    <circle cy="4.5" r="2.4" fill={PAPER} />
  </g>
);
/** An envelope lying on the top of a slab. */
const Mail = ({ at: p, as = "white" }: { at: Pt; as?: Material }) => (
  <Block at={p} w={1.3} d={1.7} h={0.2} r={0.15} as={as}>
    <On side="top" at={[p[0], p[1], (p[2] ?? 0) + 0.2]}><path d="M12 -15L-1 0L12 15" {...line} strokeWidth={1.75} /></On>
  </Block>
);
const Lamp = ({ at: p, on }: { at: Pt; on: string }) => {
  const [x, y] = at(p);
  return (
    <g>
      <circle cx={x} cy={y} r="8" fill={on} stroke={INK} strokeWidth="1.75" />
      <path d={`M${x - 4} ${y - 1.5}a4.5 4.5 0 0 1 4 -3.5`} fill="none" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" />
    </g>
  );
};
const Ball = ({ at: p, as }: { at: Pt; as: "sea" | "sand" }) => {
  const [x, y] = at(p);
  return (
    <g>
      <ellipse fill="var(--iso-shadow)" cx={x + 2} cy={y + 1} rx="12" ry="7" />
      <circle cx={x} cy={y - 6} r="6.5" fill={as === "sea" ? "#7fd1c7" : "#eebf72"} stroke={INK} strokeWidth="1.5" />
      <path d={`M${x - 3.2} ${y - 7}a4 4 0 0 1 3 -3`} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
};

/** The two groups the model has to tell apart: behind the wall, and in front of it. */
const FAR: Pt[] = [[-3.4, -2.2], [-2.2, -3.2], [-3.6, -0.2], [-1.6, -1.6], [-0.4, -3.4], [1.2, -3.6], [-2.4, 0.6], [0.2, -1.8]];
const NEAR: Pt[] = [[3.5, -1.2], [2.4, 0.4], [3.4, 1.4], [1.2, 1.8], [2.2, 3], [-0.4, 2.6], [0.6, 3.6], [-1.6, 3.7]];
/** A glass wall standing on a curve across the floor. */
const Wall = ({ along, bad }: { along: Pt[]; bad?: boolean }) => {
  const h = 1.5;
  const z = 0.35;
  const go = (pts: Pt[], up: number) => pts.map(([x, y]) => at([x, y, z + up]).join(" ")).join("L");
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${go(along, 0)}L${go([...along].reverse(), h)}Z`} fill={bad ? ROSE : "#2a9488"} fillOpacity=".42" />
      <path d={`M${go(along, 0)}M${go(along, h)}`} fill="none" stroke={bad ? "#b3323f" : "#0e4a50"} strokeWidth="2.25" />
      <path d={`M${go([along[0]], 0)}L${go([along[0]], h)}M${go([along.at(-1)!], 0)}L${go([along.at(-1)!], h)}`} stroke={bad ? "#b3323f" : "#0e4a50"} strokeWidth="2.25" />
    </g>
  );
};
const curve = (bend: (t: number) => number, steps: number): Pt[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * 2 - 1;
    const b = bend(t);
    return [t * 3.9 + b, -t * 3.9 + b];
  });

/** One scene per roadmap. */
export const ROLE_SCENES: Record<string, ReactNode> = {
  // The answer is only right once the AI has read the policy.
  "ai-engineer": (
    <>
      {(["sea", "white", "sand"] as const).map((as, i) => <Block key={as} at={[0, -4.9, i * 0.5]} w={2.6} d={2} h={0.5} r={0.2} as={as} shadow={i === 0} />)}
      <Tag x={296} y={19}>refund policy</Tag>
      <Before><Wire to={[[0, -3.6], [0, -1.4]]} look="idle" /></Before>
      <Win>
        <Wire to={[[0, -3.6], [0, -1.4]]} draw={0.1} />
        <Packet to={[[0, -3.6], [0, -1.4]]} d={0.6} on={MINT} time={1.1} />
        <Ripple at={[0, 0]} w={3.2} wait={1.5} />
      </Win>
      <AI at={[0, 0]} />
      <Wire to={[[0, 3.5], [0, 1.7]]} />
      <Someone at={[0, 5]} />
      <Before>
        <Packet to={[[0, 3.5], [0, 1.7]]} time={1.3} />
        <Wire to={[[1.6, 0], [3.9, 0]]} look="bad" />
        <Tag x={292} y={210} look="bad">yes, any time</Tag>
      </Before>
      <Win>
        <Wire to={[[1.6, 0], [3.9, 0]]} draw={1.6} />
        <Pop d={2.1}><Tag x={290} y={210} look="good">within 30 days</Tag></Pop>
      </Win>
    </>
  ),
  // Every possible next word gets a score, and a likely one is picked.
  "genai-engineer": (
    <>
      {([["friday", 62, -3.6], ["monday", 21, -0.4], ["tuesday", 9, 2.8]] as const).map(([word, pct, x], i) => {
        const h = pct * 0.03;
        const p: Pt = [x + 0.2, -1.4];
        const [cx, cy] = at([x + 0.2, -1.4, h]);
        return (
          <g key={word}>
            <Before><Shade at={p} w={1.9} d={1.9} /><Bob d={i * 0.2}><Block at={p} w={1.9} h={h} as={i ? "white" : "sea"} shadow={false} /></Bob></Before>
            <Win><Shade at={p} w={1.9} d={1.9} /><Grow at={p} w={1.9} h={h} d={0.1 + i * 0.14}><Block at={p} w={1.9} h={h} as={i ? "white" : "teal"} shadow={false} /></Grow></Win>
            <Tag x={cx + [4, 40, 26][i]} y={cy - 34}>{`${word} ${pct}%`}</Tag>
          </g>
        );
      })}
      {(["due", "on"] as const).map((t, i) => (
        <Block key={t} at={[-4.2 + i * 2.7, 3.6]} w={2.4} d={1.9} h={0.45} r={0.25}>
          <On side="top" at={[-4.2 + i * 2.7, 3.6, 0.45]}><text textAnchor="middle" y="6" fontSize="19" fontWeight="600" fill={INK}>{t}</text></On>
        </Block>
      ))}
      <Zone at={[1.9, 3.6]} w={3.4} d={1.9} />
      <Win>
        <Ripple at={[1.9, 3.6]} w={3.4} d={1.9} wait={1.45} />
        <Drop d={1}>
          <Block at={[1.9, 3.6]} w={3.4} d={1.9} h={0.45} r={0.25} as="teal">
            <On side="top" at={[1.9, 3.6, 0.45]}><text textAnchor="middle" y="6" fontSize="19" fontWeight="600" fill={PAPER}>friday</text></On>
          </Block>
        </Drop>
      </Win>
    </>
  ),
  // The demo is on one island, the client's daily work on the other.
  "forward-deployed-engineer": (
    <>
      <Block at={[0, -5]} w={3.6} d={3.2} h={0.9} />
      <Block at={[-0.2, -5.2, 0.9]} w={2.1} d={1.9} h={1.9} r={0.25} as="sky" shadow={false}>
        {(["left", "right"] as const).map((side) => (
          <On key={side} side={side} at={side === "left" ? [-0.2, -4.25, 1.85] : [0.85, -5.2, 1.85]}>
            {[0, 1, 2, 3].map((i) => <rect key={i} x={i % 2 ? 4 : -14} y={-15 + Math.floor(i / 2) * 17} width="10" height="10" rx="2" fill="#fff" fillOpacity=".7" stroke={INK} strokeWidth="1.25" />)}
            <Win>{[0, 1, 2, 3].map((i) => <Pop key={i} d={1.7 + i * 0.07}><rect x={i % 2 ? 4 : -14} y={-15 + Math.floor(i / 2) * 17} width="10" height="10" rx="2" fill="#ffd987" stroke={INK} strokeWidth="1.25" /></Pop>)}</Win>
          </On>
        ))}
      </Block>
      {[-2.75, -1.55, -0.35, 0.85, 2.05].map((y, i) => {
        const plank = <Block at={[0, y, 0.55]} w={1.9} d={1.05} h={0.35} r={0.15} as={i === 0 || i === 4 ? "white" : "sand"} shadow={false} />;
        return i === 0 || i === 4 ? <g key={y}>{plank}</g> : <Win key={y}><Drop d={0.1 + (4 - i) * 0.18}>{plank}</Drop></Win>;
      })}
      <Win>
        {[2.3, 3.1].map((d) => <Packet key={d} to={[[0, 2.6, 0.95], [0, -3, 0.95]]} d={d} on={MINT} time={1.6} />)}
        <Slide d={1} from={[0, 4.6]} time={1.1}><Person at={[0.1, -2.6, 0.9]} /></Slide>
      </Win>
      <Block at={[0, 4.6]} w={3.6} d={3.6} h={0.9} />
      <Block at={[-0.6, 4.6, 0.9]} w={0.3} d={2.4} h={1.6} r={0.1} as="teal" shadow={false}>
        <On side="right" at={[-0.45, 4.6, 1.7]}><text textAnchor="middle" y="6" fontSize="16" fontWeight="600" fill={PAPER}>demo</text></On>
      </Block>
      <Before><Pace to={[0, -1.7]}><Person at={[0.5, 3.6, 0.9]} /></Pace></Before>
      <Tag x={300} y={196}>one real job</Tag>
      <Win><Pop d={2.1}><Tag x={186} y={44} look="good">live</Tag></Pop></Win>
    </>
  ),
  // Size is effort and coins are value. One idea gets the quarter.
  "ai-product-manager": (
    <>
      <Shade at={[-4.3, 0.2]} w={2.9} d={2.9} />
      <Bob><Block at={[-4.3, 0.2]} w={2.9} h={2.1} as="grey" shadow={false} /></Bob>
      {[0, 1, 2].map((i) => <Drum key={i} at={[-1.9, 0.9, i * 0.3]} w={1} h={0.3} as="sand" shadow={i === 0} />)}
      <Tag x={76} y={153}>share price</Tag>
      <Zone at={[-0.4, -4]} w={1.9} />
      {[0, 1, 2].map((i) => <Drum key={i} at={[1.6, -3.4, i * 0.3]} w={1} h={0.3} as="sand" shadow={i === 0} />)}
      <Shade at={[5, -3]} w={1.6} d={1.6} />
      <Bob d={0.35}><Block at={[5, -3]} w={1.6} h={0.9} shadow={false} /></Bob>
      <Tag x={336} y={206}>home bot</Tag>
      <Block at={[1.6, 3.4]} w={3.2} h={0.6} as="sea" />
      <Before>
        <Bob d={0.18}><Block at={[-0.4, -4]} w={1.7} h={1.2} as="teal" shadow={false} /></Bob>
        <Zone at={[1.6, 3.4, 0.6]} w={2} />
        <Tag x={270} y={38}>tickets</Tag>
      </Before>
      <Win>
        <Ripple at={[1.6, 3.4]} w={3.6} wait={0.95} />
        <Slide d={0.15} from={[-2, -7.4]} time={0.95}><Block at={[1.6, 3.4, 0.6]} w={1.7} h={1.2} as="teal" shadow={false} /></Slide>
        <Pop d={1.2}><Tag x={222} y={240} look="good">tickets first</Tag></Pop>
      </Win>
    </>
  ),
  // The agent does two steps alone and stops at the gate before the one that moves money.
  "agentic-ai-expert": (
    <>
      <Block at={[0, -5]} w={2.8} h={0.5} />
      {[[-0.6, -5.5], [0.6, -5], [-0.4, -4.3]].map(([x, y], j) => [0, 1, 2, 3].slice(j).map((i) => <Drum key={`${j}${i}`} at={[x, y, 0.5 + (i - j) * 0.28]} w={0.95} h={0.28} as="sand" shadow={false} />))}
      <Tag x={298} y={26}>refund</Tag>
      <Wire to={[[0, -0.3], [0, -3.2]]} look="idle" />
      <Win>
        <Drop d={0.9}>
          <Block at={[0, -1.9]} w={3} d={0.45} h={1.7} r={0.15} as="rose">
            <On side="left" at={[0, -1.67, 0.85]}><path d="M-5 -8V8M5 -8V8" {...line} stroke={PAPER} strokeWidth={5} /></On>
          </Block>
        </Drop>
      </Win>
      {[1, 5].map((y) => <Block key={y} at={[0, y]} w={2.5} h={0.35} as="sea" />)}
      <Wire to={[[0, 3.6], [0, 2.4]]} />
      <Before><Pace to={[0, -2.9]} time={1.5}><Agent at={[0, 1, 0.35]} /></Pace><Tag x={290} y={222} look="bad">no one checks</Tag></Before>
      <Win>
        <Slide from={[0, 4]} time={0.9}><Agent at={[0, 1, 0.35]} /></Slide>
        <Slide d={1.3} from={[8, 0]} time={0.8}><Someone at={[4.1, -1.9]} /></Slide>
        <Pop d={2}><Tag x={284} y={232} look="good">waits for a yes</Tag></Pop>
      </Win>
    </>
  ),
  // Emails in, rows out, and the unsure one goes to someone who can check it.
  "ai-automation-specialist": (
    <>
      <Block at={[0, -4.9]} w={3} d={2.6} h={0.35}>
        <On side="top" at={[0, -4.9, 0.35]}><path d="M-26 -9H26M-26 6H26M-9 -23V23" {...line} strokeWidth={1.75} /><path d="M-22 -16H-14M-4 -16H20M-22 -2H-14M-4 -2H14M-22 14H-14M-4 14H18" stroke="#2a9488" strokeWidth="4.5" strokeLinecap="round" /></On>
      </Block>
      <Tag x={336} y={44}>sheet</Tag>
      <Wire to={[[0, -1.7], [0, -3.6]]} />
      <Block at={[0, 4.2]} w={2} d={5.4} h={0.3} as="grey" />
      <AI at={[0, 0]} w={2.8} h={1.7} />
      <Mail at={[0, 3, 0.3]} />
      <Mail at={[0, 5.4, 0.3]} />
      <Tag x={64} y={150}>emails</Tag>
      <Packet to={[[0, -1.7], [0, -3.6]]} time={1} on={MINT} />
      <Before>
        <Wire to={[[1.8, 0], [4.4, 0]]} look="bad" />
        <Packet to={[[1.8, 0], [4.4, 0]]} on={ROSE} d={0.3} />
        <Tag x={310} y={210} look="bad">a guess</Tag>
      </Before>
      <Win>
        <Wire to={[[1.8, 0], [3.7, 0]]} draw={0.1} />
        <Packet to={[[1.8, 0], [3.7, 0]]} d={0.6} on={ROSE} time={1.4} />
        <Slide d={0.2} from={[7, 0]} time={0.9}><Someone at={[4.9, 0]} /></Slide>
        <Wire to={[[4.9, -1.4], [4.9, -4.9], [1.8, -4.9]]} draw={1.2} />
        <Pop d={1.8}><Tag x={196} y={236} look="good">unsure? ask</Tag></Pop>
      </Win>
    </>
  ),
  // A hiring tool is high risk: it passes three checks, or it does not pass.
  "ai-governance-specialist": (
    <>
      <Block at={[0.6, 0.2]} w={2.2} d={11} h={0.3} />
      {[3.4, 0.2, -3].map((y, i) => (
        <g key={y}>
          <Block at={[-1.6, y]} w={1.1} d={1.5} h={1.9} r={0.2} as="sky">
            <On side="right" at={[-1.05, y, 0.95]}>
              {i === 0 && <path d="M0 -11V11M-6 11H6M-11 -7H11M-11 -7l-3.5 8h7ZM11 -7l-3.5 8h7Z" {...line} strokeWidth={1.75} />}
              {i === 1 && <path d="M-8 10a8 8 0 0 1 16 0ZM0 -9.5a4.5 4.5 0 1 1 -.1 0Z" {...line} strokeWidth={2} />}
              {i === 2 && <path d="M-8 -11H4L8 -7V11H-8ZM-4 -2H4M-4 4H4" {...line} strokeWidth={2} />}
            </On>
          </Block>
          <Lamp at={[-1.6, y, 2.2]} on="#d5dad8" />
          <Before><g className="iso-blink" style={later(i * 0.25)}><Lamp at={[-1.6, y, 2.2]} on={ROSE} /></g></Before>
          <Win><Pop d={0.45 + i * 0.4}><Lamp at={[-1.6, y, 2.2]} on="#3fae86" /></Pop></Win>
        </g>
      ))}
      <Before>
        <Pace to={[0, -1]} time={0.8}><Tool at={[0.6, 4.3, 0.3]} /></Pace>
        <Tag x={250} y={222} look="bad">high risk</Tag>
      </Before>
      <Win>
        <Ripple at={[0.6, -4.2]} w={2.6} wait={1.7} />
        <Slide d={0.1} from={[0, 8.5]} time={1.7}><Tool at={[0.6, -4.2, 0.3]} /></Slide>
        <Pop d={1.9}><Tag x={280} y={214} look="good">passed 3 checks</Tag></Pop>
      </Win>
    </>
  ),
  // The crooked wall learns every ball by heart; the smooth one learns the pattern.
  "ml-engineer": (
    <>
      <Block at={[0, 0]} w={9} d={9} h={0.35} r={0.6} />
      {FAR.map((p) => <Ball key={p.join()} at={[p[0], p[1], 0.35]} as="sea" />)}
      <Before><Pace to={[0.4, 0.4]} time={0.7}><Wall bad along={curve((t) => Math.sin(t * 13) * 0.75 + Math.sin(t * 5) * 0.3, 60)} /></Pace></Before>
      <Win><Drop d={0.1}><Wall along={curve((t) => 0.55 - t * t * 0.9, 24)} /></Drop></Win>
      {NEAR.map((p) => <Ball key={p.join()} at={[p[0], p[1], 0.35]} as="sand" />)}
      <Before><Tag x={200} y={18} look="bad">learned by heart</Tag></Before>
      <Win><Pop d={0.8}><Tag x={200} y={18} look="good">learned the pattern</Tag></Pop></Win>
    </>
  ),
  // One request in twenty goes to the new model, while someone watches.
  "mlops-engineer": (
    <>
      <Block at={[0, -4.8]} w={2.6} h={1.6} as="sky">
        <On side="left" at={[0, -3.5, 0.8]}><text textAnchor="middle" y="7" fontSize="20" fontWeight="700" fill={INK}>v1</text></On>
      </Block>
      <Wire to={[[0, -1.3], [0, -3.2]]} />
      <Block at={[0, 0]} w={2.2} h={1.1} as="teal">
        <On side="top" at={[0, 0, 1.1]}><path d="M-10 0H-2L8 -8M-2 0L8 8" {...line} stroke={PAPER} strokeWidth={3} /></On>
      </Block>
      {[0, 0.5, 1].map((d) => <Packet key={d} to={[[0, -1.3], [0, -3.2]]} d={d} time={1.5} />)}
      <Wire to={[[0, 3], [0, 1.4]]} />
      <Block at={[0, 5]} w={3.4} h={0.35} />
      {[[-1, 4], [0, 4], [1, 4], [-1, 5], [0, 5], [1, 5], [-1, 6], [0, 6], [1, 6]].map(([x, y], i) => <Person key={i} at={[x, y, 0.35]} tall={0.72} as={(["sand", "sea", "sky"] as const)[(i * 2 + (i % 4)) % 3]} />)}
      <Before>
        <Zone at={[5, 0]} w={2.2} />
        <Tag x={292} y={18}>100%</Tag>
        <Tag x={300} y={241}>v2 waits</Tag>
      </Before>
      <Win>
        <Tag x={292} y={18}>95%</Tag>
        <Wire to={[[1.3, 0], [3.5, 0]]} draw={0.7} />
        <Packet to={[[1.3, 0], [3.5, 0]]} d={1.2} time={2} />
        <Ripple at={[5, 0]} w={2.6} wait={0.5} />
        <Drop d={0.1}>
          <Block at={[5, 0]} w={2} h={1.5} as="sand">
            <On side="left" at={[5, 1, 0.75]}><text textAnchor="middle" y="7" fontSize="20" fontWeight="700" fill={INK}>v2</text></On>
          </Block>
        </Drop>
        <Pop d={1.3}><Tag x={290} y={241} look="good">5%, watched</Tag></Pop>
      </Win>
    </>
  ),
  // The order hidden in the email gets into the assistant, and meets a wall it cannot open.
  "ai-security-engineer": (
    <>
      <Block at={[-5, 0]} w={0.4} d={3} h={1.9} r={0.15}>
        <On side="right" at={[-4.8, 0, 0.95]}><path d="M-32 -21L0 5L32 -21" {...line} /><path d="M-18 13H18" stroke={ROSE} strokeWidth="6" strokeLinecap="round" /></On>
      </Block>
      <Tag x={104} y={18} look="bad">hidden order</Tag>
      <Win><Ripple at={[2.5, 0]} w={1.2} d={4} wait={0.6} /></Win>
      <Wire to={[[-4.4, 0], [-1.7, 0]]} look="bad" />
      <AI at={[0, 0]} />
      <Before>
        <Packet to={[[-4.4, 0], [-1.7, 0]]} on={ROSE} />
        <Wire to={[[1.7, 0], [4, 0]]} look="bad" />
        <Packet to={[[1.7, 0], [4, 0]]} on={ROSE} d={0.8} />
      </Before>
      <Win>
        <Packet to={[[-4.4, 0], [-1.7, 0]]} on={ROSE} time={1.3} />
        <Drop d={0.1}>
          <Block at={[2.5, 0]} w={0.6} d={3.4} h={2.1} r={0.15} as="sea">
            <On side="right" at={[2.8, 0, 1.05]}><Lock s={1.25} /></On>
          </Block>
        </Drop>
      </Win>
      <Drum at={[5.4, 0]} w={2.3} h={1.5} bands={2} />
      <Tag x={302} y={241}>contacts</Tag>
      <Win><Pop d={1}><Tag x={142} y={236} look="good">locked out</Tag></Pop></Win>
    </>
  ),
  // One model provider is down; the gateway already has a second road.
  "ai-system-architect": (
    <>
      <Block at={[-5, 0]} w={2.6} h={0.35} />
      <Block at={[-5.4, 0, 0.35]} w={0.3} d={2.1} h={1.5} r={0.1} as="sky" shadow={false}>
        <On side="right" at={[-5.25, 0, 1.1]}><path d="M-15 -8H-2M-15 0H12M-15 8H6" {...line} strokeWidth={3} /></On>
      </Block>
      <Tag x={98} y={24}>your app</Tag>
      <Wire to={[[-3.5, 0], [-1.7, 0]]} />
      <Block at={[0, -5]} w={2.4} h={1.5} as="grey">
        <On side="left" at={[0, -3.8, 0.75]}><path d="M-8 -8L8 8M8 -8L-8 8" {...line} stroke="#b3323f" strokeWidth={4.5} /></On>
      </Block>
      <Tag x={296} y={17} look="bad">model A</Tag>
      <Wire to={[[0, -1.7], [0, -3.6]]} look="bad" />
      <Block at={[0, 0]} w={2.6} h={1.2} as="teal">
        <On side="top" at={[0, 0, 1.2]}><path d="M-12 -6H8L2 -12M12 6H-8L-2 12" {...line} stroke={PAPER} strokeWidth={3} /></On>
      </Block>
      <Packet to={[[-3.5, 0], [-1.7, 0]]} time={1.2} />
      <Tag x={126} y={210}>gateway</Tag>
      <Before>
        <Packet to={[[0, -1.7], [0, -3.6]]} on={ROSE} time={1.2} />
        <Wire to={[[1.7, 0], [3.5, 0]]} look="idle" />
        <Block at={[5, 0]} w={2.4} h={1.5} />
        <Tag x={300} y={241}>model B</Tag>
      </Before>
      <Win>
        <Wire to={[[1.7, 0], [3.5, 0]]} draw={0.2} />
        <Ripple at={[5, 0]} w={3} wait={0.8} />
        <Block at={[5, 0]} w={2.4} h={1.5} as="sea">
          <On side="left" at={[5, 1.2, 0.75]}><path d="M-9 0L-2.5 7L9 -7" {...line} strokeWidth={4.5} /></On>
        </Block>
        <Packet to={[[1.7, 0], [3.5, 0]]} d={0.9} on={MINT} time={1.2} />
        <Pop d={0.9}><Tag x={300} y={241} look="good">model B</Tag></Pop>
      </Win>
    </>
  ),
};

/** The agent: a small teal robot with a face. */
function Agent({ at: [x, y, z = 0] }: { at: Pt }) {
  const [ax, ay] = at([x, y, z + 1.4]);
  return (
    <>
      <Block at={[x, y, z]} w={1.6} h={1.4} r={0.35} as="teal" shadow={false}>
        <On side="left" at={[x, y + 0.8, z + 0.75]}><path d="M-6 -3V3M6 -3V3" stroke={MINT} strokeWidth="5" strokeLinecap="round" /></On>
      </Block>
      <path d={`M${ax} ${ay}V${ay - 11}`} stroke={INK} strokeWidth="2" />
      <circle cx={ax} cy={ay - 13} r="4" fill="#eebf72" stroke={INK} strokeWidth="1.5" />
    </>
  );
}
/** The hiring tool that has to pass. */
function Tool({ at: [x, y, z = 0] }: { at: Pt }) {
  return (
    <Block at={[x, y, z]} w={1.6} h={1.2} r={0.3} as="teal" shadow={false}>
      <On side="top" at={[x, y, z + 1.2]}><path d="M0 -9C1 -2.5 2.5 -1 9 0C2.5 1 1 2.5 0 9C-1 2.5 -2.5 1 -9 0C-2.5 -1 -1 -2.5 0 -9Z" fill={MINT} /></On>
    </Block>
  );
}

/**
 * A role's scene. `done` is false on the role's page until the visitor makes the right call; `wrong` shakes it once. `live`
 * lets it move, and it goes on moving, so it needs a pause button beside it.
 */
export function RoleCover({ role, done = true, wrong = false, live = false, className = "" }: { role: string; done?: boolean; wrong?: boolean; live?: boolean; className?: string }) {
  const scene = ROLE_SCENES[role];
  if (!scene) return null;
  return (
    <div aria-hidden="true" data-scene="" data-done={done ? "" : undefined} data-wrong={wrong ? "" : undefined} data-live={live ? "" : undefined} className={`overflow-hidden ${className}`}>
      <Stage>{scene}</Stage>
    </div>
  );
}

// EX-1: a roadmap's expert track, after its stages: each module's written expert lessons, then its drills
// and labs with the stars this device has won. Lessons still being written are left out (AQ-7).
import { IconTile, List, ListRow } from "@/components/app";
import { ProTag } from "@/components/pro-tag";
import { getDrill, getGuidedPaper, getLab, getMission, getStop } from "@/lib/content";
import type { Goal } from "@/lib/content/schema";
import { PieceStars, TrackStars } from "./expert-stars";
import { FoldWhenLocked } from "./roadmap-gate";

export function ExpertTrack({ path }: { path: Goal }) {
  const modules = path.expert
    .map((m) => ({
      ...m,
      written: m.lessons.map((id) => getStop(id)).filter((s) => s !== undefined),
      drillList: m.drills.map((id) => getDrill(id)!),
      labList: m.labs.map((id) => getLab(id)!),
      paperList: m.papers.map((id) => getGuidedPaper(id)!),
      missionList: m.missions.map((id) => getMission(id)!),
    }))
    .filter((m) => m.written.length + m.drillList.length + m.labList.length + m.paperList.length + m.missionList.length > 0);
  if (!modules.length) return null;
  const pieces = modules.flatMap((m) => [
    ...m.drillList.map((d) => ({ kind: "drill" as const, id: d.id })),
    ...m.labList.map((l) => ({ kind: "lab" as const, id: l.id })),
    ...m.paperList.map((p) => ({ kind: "paper" as const, id: p.id })),
    ...m.missionList.map((b) => ({ kind: "mission" as const, id: b.id })),
  ]);
  return (
    <section aria-labelledby="expert-track-h" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="expert-track-h" className="text-lg font-semibold">
          Expert track
        </h2>
        <TrackStars pieces={pieces} />
      </div>
      <p className="mt-0.5 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
        Past job-ready: how the parts work inside, how they fail in production, and the original papers. Each module ends with a debugging drill, a lab, an original paper and a system to build, each worth up to three stars.
      </p>
      <FoldWhenLocked label={`See the ${modules.length} ${modules.length === 1 ? "module" : "modules"}`}>
        <div className="mt-4 flex flex-col gap-6">
          {modules.map((m) => (
            <div key={m.id}>
              <h3 className="font-semibold">{m.title}</h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{m.summary}</p>
              <div className="mt-3">
                <List label={m.title}>
                  {m.written.map((s) => (
                    <ListRow key={s.id} href={`/stop/${s.id}`} leading={<IconTile icon="book" />} title={<>{s.title} <ProTag id={s.id} level={s.level} /></>} meta="Expert lesson" />
                  ))}
                  {m.drillList.map((d) => (
                    <ListRow key={d.id} href={`/drills/${d.id}`} leading={<IconTile icon="search" tone="amber" />} title={d.title} meta={`Debugging drill · about ${d.minutes} minutes`} trailing={<PieceStars kind="drill" id={d.id} />} />
                  ))}
                  {m.labList.map((l) => (
                    <ListRow key={l.id} href={`/labs/${l.id}`} leading={<IconTile icon="code" tone="amber" />} title={l.title} meta={`Lab · about ${l.minutes} minutes`} trailing={<PieceStars kind="lab" id={l.id} />} />
                  ))}
                  {m.paperList.map((p) => (
                    <ListRow key={p.id} href={`/papers/${p.id}`} leading={<IconTile icon="book" tone="amber" />} title={p.title} meta={`Paper club · ${p.paper.venue} · about ${p.minutes} minutes`} trailing={<PieceStars kind="paper" id={p.id} />} />
                  ))}
                  {m.missionList.map((b) => (
                    <ListRow key={b.id} href={`/build/${b.id}`} leading={<IconTile icon="flow" tone="amber" />} title={b.title} meta={`${b.case ? "Architecture case" : "System builder"} · about ${b.minutes} minutes`} trailing={<PieceStars kind="mission" id={b.id} />} />
                  ))}
                </List>
              </div>
            </div>
          ))}
        </div>
      </FoldWhenLocked>
    </section>
  );
}

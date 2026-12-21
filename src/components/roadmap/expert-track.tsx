// EX-1: a roadmap's expert track, after its stages: each module's written expert lessons, then its drills
// and labs with the stars this device has won. Lessons still being written are left out (AQ-7).
import { IconTile, List, ListRow } from "@/components/app";
import { getDrill, getLab, getStop } from "@/lib/content";
import type { Goal } from "@/lib/content/schema";
import { PieceStars, TrackStars } from "./expert-stars";

export function ExpertTrack({ path }: { path: Goal }) {
  const modules = path.expert
    .map((m) => ({
      ...m,
      written: m.lessons.map((id) => getStop(id)).filter((s) => s !== undefined),
      drillList: m.drills.map((id) => getDrill(id)!),
      labList: m.labs.map((id) => getLab(id)!),
    }))
    .filter((m) => m.written.length > 0 || m.drillList.length > 0 || m.labList.length > 0);
  if (!modules.length) return null;
  const pieces = modules.flatMap((m) => [...m.drillList.map((d) => ({ kind: "drill" as const, id: d.id })), ...m.labList.map((l) => ({ kind: "lab" as const, id: l.id }))]);
  return (
    <section aria-labelledby="expert-track-h" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="expert-track-h" className="text-lg font-semibold">
          Expert track
        </h2>
        <TrackStars pieces={pieces} />
      </div>
      <p className="mt-0.5 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
        Past job-ready: how the parts work inside, how they fail in production, and the original papers. Each module ends with a debugging drill and a lab that win up to three stars.
      </p>
      <div className="mt-4 flex flex-col gap-6">
        {modules.map((m) => (
          <div key={m.id}>
            <h3 className="font-semibold">{m.title}</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{m.summary}</p>
            <div className="mt-3">
              <List label={m.title}>
                {m.written.map((s) => (
                  <ListRow key={s.id} href={`/stop/${s.id}`} leading={<IconTile icon="book" />} title={s.title} meta="Expert lesson" />
                ))}
                {m.drillList.map((d) => (
                  <ListRow key={d.id} href={`/drills/${d.id}`} leading={<IconTile icon="search" tone="amber" />} title={d.title} meta={`Debugging drill · about ${d.minutes} minutes`} trailing={<PieceStars kind="drill" id={d.id} />} />
                ))}
                {m.labList.map((l) => (
                  <ListRow key={l.id} href={`/labs/${l.id}`} leading={<IconTile icon="code" tone="amber" />} title={l.title} meta={`Lab · about ${l.minutes} minutes`} trailing={<PieceStars kind="lab" id={l.id} />} />
                ))}
              </List>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

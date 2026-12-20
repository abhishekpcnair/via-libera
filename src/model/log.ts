/* eslint-disable @typescript-eslint/no-explicit-any */
// The answer log: day documents ({day, sessions, events}) plus batches not stored yet ({day, session, events}).

/** All events and sessions, oldest first; batches still in the outbox count already. */
export function flatten(docs: any[] | null | undefined, outbox: any[] | null | undefined): { ev: any[]; ses: any[] } {
  const ev: any[] = [],
    ses: any[] = [],
    seen = new Set<string>();
  (docs || []).forEach((d) => {
    Object.values(d.sessions || {}).forEach((s: any) => {
      seen.add(s.id);
      ses.push(Object.assign({ day: d.day }, s));
    });
    (d.events || []).forEach((e: any) => ev.push(e));
  });
  (outbox || []).forEach((b) => {
    if (seen.has(b.session.id)) return;
    ses.push(Object.assign({ day: b.day, pending: true }, b.session));
    b.events.forEach((e: any) => ev.push(e.slice(0, 6).concat([b.session.id])));
  });
  ev.sort((a, b) => a[5] - b[5]);
  return { ev, ses };
}

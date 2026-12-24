// A chapter name as the facade gives it (api.topicName, `name` on view rows). EN users get "English (Italiano)":
// the Italian part is marked lang="it" so a screen reader speaks it in Italian (WCAG 3.1.2, UI-SPEC 7).
// IT users get the Italian name alone, which is the page language, so it needs no mark.
//
//   <ChapterName name={row.name} />                     "Right of way (<span lang="it">Precedenza e incroci</span>)"
//   <ChapterName en="Right of way" it="Precedenza" />   the same, from the two parts
import { useT } from '../../i18n/t';

export interface ChapterNameProps {
  /** The facade's name: "English (Italiano)" in EN, "Italiano" in IT. */
  name?: string;
  /** Or the two parts. `it` alone renders the Italian name. */
  en?: string | null;
  it?: string;
}

/** Split "English (Italiano)" into its parts; a name with no trailing "(…)" is all Italian. */
export function splitChapterName(name: string): { en: string | null; it: string } {
  const m = /^(.*\S)\s+\(([^()]+)\)$/.exec(name.trim());
  return m ? { en: m[1]!, it: m[2]! } : { en: null, it: name };
}

export function ChapterName({ name, en, it }: ChapterNameProps) {
  const { lang } = useT();
  // IT: the facade name is the Italian name whole (it may hold its own brackets)
  if (lang !== 'en') return <>{name ?? it ?? ''}</>;
  const parts = name !== undefined ? splitChapterName(name) : { en: en ?? null, it: it ?? '' };
  if (!parts.en) return <span lang="it">{parts.it}</span>;
  return (
    <>
      {parts.en} (<span lang="it">{parts.it}</span>)
    </>
  );
}

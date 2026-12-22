// DEF-20: the hard-coded-string rule is on as an error for src/ui (D-26: an error from v0.4) and catches the usual
// places, while keys, symbols and numbers pass. Runs the repo's own eslint.config.js.
import { ESLint } from 'eslint';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const cwd = fileURLToPath(new URL('../..', import.meta.url));
const lint = async (code: string, filePath = 'src/ui/screens/Probe.tsx') => {
  const [r] = await new ESLint({ cwd }).lintText(code, { filePath });
  return r.messages.filter((m) => m.ruleId === 'i18n/no-hardcoded-strings');
};

describe('i18n/no-hardcoded-strings', () => {
  it('errors on JSX text and on aria-label, title, placeholder and alt', async () => {
    const found = await lint(`export const P = () => (
  <div aria-label="Close" title={'Open'}>
    Hello
    {'world'}
    <input placeholder="Type here" />
    <img alt="A sign" />
  </div>
);`);
    expect(found).toHaveLength(6);
    expect(found.every((m) => m.severity === 2)).toBe(true);
  });

  it('lets keys, t() calls, symbols, numbers and empty alt pass', async () => {
    const found = await lint(`declare const t: (k: string) => string;
declare const Page: (p: { title: string; children?: unknown }) => null;
export const P = ({ n }: { n: number }) => (
  <Page title="screen.today">
    <p title={t('a.b')}>· {n} × 30/30</p>
    <img alt="" />
    <span aria-label={t('common.close')}>{t('common.next')}</span>
  </Page>
);`);
    expect(found).toEqual([]);
  });

  it('applies to src/ui only', async () => {
    expect(await lint('export const P = () => <p>Hello</p>;', 'src/app/Probe.tsx')).toEqual([]);
  });
});

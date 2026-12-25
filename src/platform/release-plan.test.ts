// w5-r1 qa B5 (D-59): the release plan of release.yml `meta`. The two plan simulations the Tester asked for, plus the
// rules around them: the rehearsal runs while no release of the minor is published, the proof on the first tag after
// one is.
import { describe, expect, it } from 'vitest';
import { type Release, plan } from '../../.github/scripts/release-plan.mjs';

const pub = (t: string): Release => ({ tagName: t, isDraft: false, isPrerelease: false });
const draft = (t: string): Release => ({ tagName: t, isDraft: true, isPrerelease: false });
const pre = (t: string): Release => ({ tagName: t, isDraft: false, isPrerelease: true });
const run = (tag: string, releases: Release[], extra: { proofAgain?: boolean; tauri?: boolean } = {}) => {
  const r = plan({ tag, pkg: tag.replace(/^v/, ''), releases, ...extra });
  if ('error' in r) throw new Error(r.error);
  return r;
};

describe('release plan (D-26, D-54, D-59)', () => {
  it('below v0.6.0: no Windows job, no draft, as before (W1 acceptance 1)', () => {
    expect(run('v0.5.2', [])).toMatchObject({ pages: true, windows: false, rehearsal: false, proof: false });
    expect(run('v0.5.2-rc.1', [])).toMatchObject({ pages: false, windows: false });
  });

  it('R1: v0.6.0-rc.1 first rehearses, publishes nothing to Pages', () => {
    expect(run('v0.6.0-rc.1', [])).toMatchObject({ pages: false, windows: true, rehearsal: true, rehearsal_to: '0.6.1-rc.1', proof: false });
  });

  it('v0.6.0 with no release yet (gh release list empty today): rehearsal, no proof', () => {
    expect(run('v0.6.0', [pre('v0.6.0-rc.1')])).toMatchObject({ windows: true, rehearsal: true, rehearsal_to: '0.6.1', proof: false });
  });

  it('simulation 1: v0.6.0 failed (left a draft), then v0.6.1 rehearses again and makes no proof', () => {
    const r = run('v0.6.1', [draft('v0.6.0'), pre('v0.6.0-rc.1')]);
    expect(r).toMatchObject({ windows: true, rehearsal: true, rehearsal_to: '0.6.2', proof: false, proof_from: '' });
    // and once v0.6.1 is out, v0.6.2 proves from it
    expect(run('v0.6.2', [pub('v0.6.1'), draft('v0.6.0')])).toMatchObject({ rehearsal: false, proof: true, proof_from: '0.6.1' });
  });

  it('simulation 2: v0.6.0 published, then v0.6.1 runs the proof from 0.6.0 and no rehearsal', () => {
    expect(run('v0.6.1', [pub('v0.6.0'), pre('v0.6.0-rc.1')])).toMatchObject({ rehearsal: false, proof: true, proof_from: '0.6.0' });
  });

  it('a failed proof tag is fixed forward: v0.6.1 left a draft, v0.6.2 proves from 0.6.0 again', () => {
    expect(run('v0.6.2', [draft('v0.6.1'), pub('v0.6.0')])).toMatchObject({ proof: true, proof_from: '0.6.0' });
  });

  it('after two published releases of the minor: no proof unless VL_UPDATE_PROOF, which proves from the newest', () => {
    const rs = [pub('v0.6.1'), pub('v0.6.0')];
    expect(run('v0.6.2', rs)).toMatchObject({ rehearsal: false, proof: false });
    expect(run('v0.6.2', rs, { proofAgain: true })).toMatchObject({ proof: true, proof_from: '0.6.1' });
  });

  it('a new minor starts over: v0.7.0 rehearses and proves from 0.6.1 (D-87), v0.7.1 proves from 0.7.0', () => {
    const rs = [pub('v0.6.1'), pub('v0.6.0')];
    expect(run('v0.7.0', rs)).toMatchObject({ rehearsal: true, rehearsal_to: '0.7.1', proof: true, proof_from: '0.6.1' });
    expect(run('v0.7.1', [pub('v0.7.0'), ...rs])).toMatchObject({ rehearsal: false, proof: true, proof_from: '0.7.0' });
  });

  it('D-87: v1.0.0 rehearses and proves from the newest published 0.9, skipping drafts and pre-releases', () => {
    const rs = [pub('v0.9.1'), draft('v0.9.0'), pub('v0.6.3'), pub('v0.6.2'), pre('v0.6.0-rc.9')];
    expect(run('v1.0.0', rs)).toMatchObject({ windows: true, rehearsal: true, rehearsal_to: '1.0.1', proof: true, proof_from: '0.9.1' });
    // a failed v1.0.0 (left a draft): v1.0.1 proves from 0.9.1 again
    expect(run('v1.0.1', [draft('v1.0.0'), ...rs])).toMatchObject({ rehearsal: true, proof: true, proof_from: '0.9.1' });
    // once v1.0.0 is out, v1.0.1 proves from it, as within a minor
    expect(run('v1.0.1', [pub('v1.0.0'), ...rs])).toMatchObject({ rehearsal: false, proof: true, proof_from: '1.0.0' });
    // an -rc of the new major only rehearses; a newer published release is never a proof source
    expect(run('v1.0.0-rc.1', rs)).toMatchObject({ rehearsal: true, proof: false });
    expect(run('v0.9.2', [pub('v1.0.0')])).toMatchObject({ rehearsal: true, proof: false, proof_from: '' });
  });

  it('-rc tags always rehearse and never prove', () => {
    expect(run('v0.6.2-rc.1', [pub('v0.6.1'), pub('v0.6.0')])).toMatchObject({ rehearsal: true, proof: false });
  });

  it('a tag that does not match package.json stops the plan', () => {
    expect(plan({ tag: 'v0.6.0', pkg: '0.5.1', releases: [] })).toEqual({ error: 'tag v0.6.0 does not match package.json version 0.5.1' });
  });

  it('without src-tauri there is no Windows job', () => {
    expect(run('v0.6.0', [], { tauri: false })).toMatchObject({ windows: false, rehearsal: false });
  });
});

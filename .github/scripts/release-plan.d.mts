export interface Release {
  tagName: string;
  isDraft?: boolean;
  isPrerelease?: boolean;
}
export interface Plan {
  version: string;
  pages: boolean;
  windows: boolean;
  rehearsal: boolean;
  rehearsal_to: string;
  proof: boolean;
  proof_from: string;
  note: string;
}
export function plan(o: { tag: string; pkg: string; releases: Release[]; tauri?: boolean; proofAgain?: boolean }): Plan | { error: string };

import type { SourceField, Variant } from './types';

// Facts that must be backed by a source before a car is shown in kid mode.
export const KID_REQUIRED_SOURCED: SourceField[] = ['dimensions', 'seats', 'seatLayout'];

/**
 * Why a variant is not ready for kid mode. An empty list means it is ready.
 * Kid mode shows only cars whose key facts are all verified (PROMPT 4장 6번).
 */
export function kidReadyProblems(v: Variant): string[] {
  const problems: string[] = [];
  if (v.confidence !== '확인됨') problems.push(`확인 상태가 '${v.confidence}'`);
  const d = v.dimensions;
  for (const k of ['length', 'height', 'wheelbase'] as const) {
    if (d[k] == null) problems.push(`크기 값 없음: ${k}`);
  }
  const covered = new Set(v.sources.filter((s) => s.url && s.verifiedAt).flatMap((s) => s.fields));
  for (const f of KID_REQUIRED_SOURCED) {
    if (!covered.has(f)) problems.push(`출처 없음: ${f}`);
  }
  return problems;
}

export function isKidReady(v: Variant): boolean {
  return kidReadyProblems(v).length === 0;
}

/**
 * 99sweepstakes.com - Restricted Jurisdictions Configuration
 * Maintained per Section 11 & Section 15 (Phase 6).
 *
 * NOTE: Left empty by default per Phase 6 specifications until legal counsel provides
 * the finalized approved territory list.
 */

// TODO(PM/legal): Populate with final restricted US states (e.g. ['WA', 'ID', 'MI', 'NV', 'MT'])
export const restrictedStates: string[] = [];

export function isStateRestricted(stateCode?: string | null): boolean {
  if (!stateCode) return false;
  return restrictedStates.includes(stateCode.toUpperCase().trim());
}

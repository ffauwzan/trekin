export const MILESTONE_THEME = {
  setup: { color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.12)', showPercent: false },
  focus: { color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)', showPercent: false },
  streak: { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.12)', showPercent: false },
  material: { color: '#818CF8', bg: 'rgba(129, 140, 248, 0.12)', showPercent: false },
  tryout: { color: '#FB7185', bg: 'rgba(251, 113, 133, 0.12)', showPercent: false },
  badge: { color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.12)', showPercent: false },
} as const;

export const SUBTEST_BADGE_THEME: Record<string, { label: string; color: string; bg: string }> = {
  PU:  { label: 'Penalaran Umum',     color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)' },
  PPU: { label: 'Pemahaman Umum',     color: '#2DD4BF', bg: 'rgba(45, 212, 191, 0.12)' },
  PBM: { label: 'Bacaan & Menulis',   color: '#22D3EE', bg: 'rgba(34, 211, 238, 0.12)' },
  PK:  { label: 'Kuantitatif',        color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.12)' },
  LIP: { label: 'Literasi Indonesia', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.12)' },
  LBE: { label: 'Literasi Inggris',   color: '#818CF8', bg: 'rgba(129, 140, 248, 0.12)' },
  PM:  { label: 'Matematika',         color: '#FB7185', bg: 'rgba(251, 113, 133, 0.12)' },
};

export function formatIdNumber(n: number) {
  return new Intl.NumberFormat('id-ID').format(n);
}

export function shouldShowPercent(target: number) {
  return target >= 80;
}

export type MilestoneCategory = keyof typeof MILESTONE_THEME;

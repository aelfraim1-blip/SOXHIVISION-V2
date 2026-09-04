export type ThemeColorKey = 'crimson' | 'indigo' | 'emerald' | 'purple' | 'amber' | 'cyan';

export interface ThemeOption {
  id: ThemeColorKey;
  name: string;
  badgeLabel: string;
  hex: string;
  dotBg: string;
  activeBorder: string;
  accentClass: string;
  textAccent: string;
  bgAccent: string;
  glowShadow: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'crimson',
    name: 'HIV Red Ribbon',
    badgeLabel: 'Red Awareness',
    hex: '#E11D48',
    dotBg: 'bg-rose-600',
    activeBorder: 'border-rose-500',
    accentClass: 'from-rose-600 to-rose-700',
    textAccent: 'text-rose-400',
    bgAccent: 'bg-rose-500/10 border-rose-500/30',
    glowShadow: 'shadow-rose-600/30',
  },
  {
    id: 'indigo',
    name: 'Classic Indigo',
    badgeLabel: 'Deep Navy',
    hex: '#6366F1',
    dotBg: 'bg-indigo-600',
    activeBorder: 'border-indigo-500',
    accentClass: 'from-indigo-600 to-indigo-700',
    textAccent: 'text-indigo-400',
    bgAccent: 'bg-indigo-500/10 border-indigo-500/30',
    glowShadow: 'shadow-indigo-600/30',
  },
  {
    id: 'emerald',
    name: 'Surveillance Emerald',
    badgeLabel: 'Bio Teal',
    hex: '#10B981',
    dotBg: 'bg-emerald-500',
    activeBorder: 'border-emerald-500',
    accentClass: 'from-emerald-600 to-teal-600',
    textAccent: 'text-emerald-400',
    bgAccent: 'bg-emerald-500/10 border-emerald-500/30',
    glowShadow: 'shadow-emerald-600/30',
  },
  {
    id: 'purple',
    name: 'Royal Violet',
    badgeLabel: 'Deep Purple',
    hex: '#8B5CF6',
    dotBg: 'bg-purple-600',
    activeBorder: 'border-purple-500',
    accentClass: 'from-purple-600 to-indigo-700',
    textAccent: 'text-purple-400',
    bgAccent: 'bg-purple-500/10 border-purple-500/30',
    glowShadow: 'shadow-purple-600/30',
  },
  {
    id: 'amber',
    name: 'Alert Amber',
    badgeLabel: 'Surveillance Gold',
    hex: '#F59E0B',
    dotBg: 'bg-amber-500',
    activeBorder: 'border-amber-500',
    accentClass: 'from-amber-500 to-orange-600',
    textAccent: 'text-amber-400',
    bgAccent: 'bg-amber-500/10 border-amber-500/30',
    glowShadow: 'shadow-amber-600/30',
  },
  {
    id: 'cyan',
    name: 'Cyber Cyan',
    badgeLabel: 'Neon Turquoise',
    hex: '#06B6D4',
    dotBg: 'bg-cyan-500',
    activeBorder: 'border-cyan-500',
    accentClass: 'from-cyan-600 to-blue-600',
    textAccent: 'text-cyan-400',
    bgAccent: 'bg-cyan-500/10 border-cyan-500/30',
    glowShadow: 'shadow-cyan-600/30',
  },
];

export const applyThemeToDocument = (themeKey: ThemeColorKey) => {
  const theme = THEME_OPTIONS.find((t) => t.id === themeKey) || THEME_OPTIONS[0];
  const root = document.documentElement;

  root.style.setProperty('--accent-hex', theme.hex);

  // Set attribute on root element
  root.setAttribute('data-theme', themeKey);
};

/**
 * theme.ts
 *
 * AntCrowd Researcher — Refreshed Design System
 *
 * Brand: Deep navy/charcoal base + Electric Teal (#00D4AA) primary accent.
 * Secondary accents per service for visual identity.
 */

export const Colors = {
  bg: {
    primary:   '#080C14',   // deep dark navy
    secondary: '#0D1525',   // slightly lighter for cards
    card:      '#111C30',   // card surface
    cardAlt:   '#0F1A2E',   // alternate card
    border:    '#1E2D45',   // subtle border
    muted:     '#162036',   // muted fill
    glass:     'rgba(13,21,37,0.85)', // glassmorphism overlay
  },
  brand: {
    primary:   '#00D4AA',   // electric teal
    secondary: '#00B8F5',   // sky blue accent
    muted:     'rgba(0,212,170,0.12)',
    border:    'rgba(0,212,170,0.25)',
    gradient:  ['#00D4AA', '#00B8F5'] as const,
  },
  severity: {
    critical:       '#FF4560',
    high:           '#FF7043',
    medium:         '#FFB300',
    low:            '#00C853',
    informational:  '#42A5F5',
  },
  status: {
    active:    '#00C853',
    pending:   '#FFB300',
    open:      '#94a3b8',
    triaged:   '#42A5F5',
    resolved:  '#00C853',
    paid:      '#AB47BC',
    declined:  '#FF4560',
    accepted:  '#00C853',
    approved:  '#00C853',
    rejected:  '#FF4560',
    duplicate: '#FF7043',
    closed:    '#455A64',
    draft:     '#546E7A',
    inRetest:  '#00B8F5',
  },
  service: {
    pentest:   '#FF4560',
    bugBounty: '#FF7043',
    aiRedTeam: '#AB47BC',
    challenge: '#00B8F5',
  },
  text: {
    primary:   '#EDF2FF',
    secondary: '#8EAAC8',
    muted:     '#4A6080',
    inverse:   '#080C14',
  },
  // Utility gradients for shimmer / hero
  gradient: {
    teal:     ['#00D4AA', '#00B8F5'],
    pentest:  ['#FF4560', '#FF7043'],
    bounty:   ['#FF7043', '#FFB300'],
    aiRedTeam:['#AB47BC', '#7E57C2'],
    challenge:['#00B8F5', '#00D4AA'],
    dark:     ['#0D1525', '#080C14'],
    card:     ['#111C30', '#0D1525'],
  } as Record<string, readonly string[]>,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const FontSize = {
  xs:   11,
  sm:   12,
  base: 14,
  md:   15,
  lg:   16,
  xl:   20,
  xxl:  24,
  xxxl: 30,
  hero: 38,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  teal: {
    shadowColor: '#00D4AA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
};
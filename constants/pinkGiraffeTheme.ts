/**
 * Pink Giraffe brand theme — derived from logo and wireframe.
 * @see docs/STYLE_GUIDE.md
 */

export const PinkGiraffeColors = {
  vibrantPink: '#EC6992',
  dustyRose: '#E99CB3',
  lightPink: '#FEE7EB',
  pastelPink: '#FCE3E8',
  blushPink: '#FFC2C2',
  veryLightPink: '#FAD7DF',
  deepPurple: '#6C3D66',
  mutedTeal: '#6BBDB4',
  brightYellow: '#FFD700',
  orangeYellow: '#D4A712',
  reddishBrown: '#9A4D4D',
  brown: '#824747',
  white: '#FFFFFF',
  darkGray: '#333333',
  lightGray: '#F5F5F5',
} as const;

export const PinkGiraffeTheme = {
  light: {
    background: PinkGiraffeColors.white,
    backgroundSecondary: PinkGiraffeColors.pastelPink,
    text: PinkGiraffeColors.darkGray,
    textSecondary: PinkGiraffeColors.deepPurple,
    accent: PinkGiraffeColors.vibrantPink,
    accentSecondary: PinkGiraffeColors.mutedTeal,
    border: PinkGiraffeColors.veryLightPink,
    tabIconDefault: PinkGiraffeColors.reddishBrown,
    tabIconSelected: PinkGiraffeColors.vibrantPink,
    cardBackground: PinkGiraffeColors.pastelPink,
    welcomeBanner: PinkGiraffeColors.pastelPink,
  },
  dark: {
    background: '#1A1518',
    backgroundSecondary: '#2D2428',
    text: PinkGiraffeColors.lightPink,
    textSecondary: PinkGiraffeColors.dustyRose,
    accent: PinkGiraffeColors.vibrantPink,
    accentSecondary: PinkGiraffeColors.mutedTeal,
    border: PinkGiraffeColors.deepPurple,
    tabIconDefault: PinkGiraffeColors.reddishBrown,
    tabIconSelected: PinkGiraffeColors.vibrantPink,
    cardBackground: '#2D2428',
    welcomeBanner: '#2D2428',
  },
} as const;

export const PinkGiraffeSpacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const PinkGiraffeBorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;

export const COLORS = {
  PRIMARY: {
    DARK: '#005A9E',
    LIGHT: '#3C7FEB',
    PALE: '#F0F8FF',
  },
  NEUTRAL: {
    WHITE: '#FFFFFF',
    SURFACE_SECONDARY: '#F9F9F9',
    BORDER_SUBTLE: '#E5E7EB',
    BORDER_STRONG: '#D0D0D0',
    TEXT_PRIMARY: '#242424',
    TEXT_SECONDARY: '#737373',
  },
  SEMANTIC: {
    SUCCESS: '#107C10',
    WARNING: '#FFB900',
    ERROR: '#E81123',
    INFO: '#005A9E',
  },
} as const;

export const TYPOGRAPHY = {
  HEADING_LARGE: '32px',
  HEADING_MEDIUM: '24px',
  HEADING_SMALL: '20px',
  BODY_LARGE: '16px',
  BODY_MEDIUM: '14px',
  BODY_SMALL: '12px',
} as const;

export const SPACING = {
  XS: '2px',
  SM: '4px',
  MD: '8px',
  LG: '16px',
  XL: '32px',
} as const;

export const BORDER_RADIUS = {
  SMALL: '2px',
  MEDIUM: '4px',
  LARGE: '8px',
} as const;

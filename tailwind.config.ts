import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';
import plugin from 'tailwindcss/plugin';

// Design tokens copied verbatim from the QR Wedding Photo Wall design system.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#E6D3B3',
        'on-primary': '#241A06',
        'deep-wine': '#D7C4A5',
        'on-deep-wine': '#3A2F19',
        secondary: '#4A3525',
        'on-secondary': '#FFFFFF',
        'matcha-mist': '#F7EFE2',
        'on-matcha-mist': '#3A2F19',
        surface: '#FFFFFF',
        'on-surface': '#241A06',
        'surface-subtle': '#F9EFE2',
        'on-surface-subtle': '#241A06',
        outline: '#DDD1C0',
        'outline-burgundy': '#BFA988',
        'outline-matcha': '#4A3525',
        muted: '#675D52',
        error: '#BA1A1A',
        'on-error': '#FFFFFF',
        'error-container': '#FFDAD6',
        'on-error-container': '#410002',
        success: '#4A3525',
        'on-success': '#FFFFFF',
        'success-container': '#F7EFE2',
        'on-success-container': '#241A06',
      },
      borderRadius: {
        none: '0px',
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        '2xl': '48px',
        '3xl': '64px',
        'page-x': '20px',
      },
      fontFamily: {
        couple: ['var(--font-elsie)', 'serif'],
        display: ['var(--font-playfair)', 'serif'],
        headline: ['var(--font-playfair)', 'serif'],
        title: ['var(--font-inter)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        label: ['var(--font-inter)', 'sans-serif'],
        arabic: ['var(--font-amiri)', 'serif'],
      },
      fontSize: {
        'couple-name': ['36px', { lineHeight: '42px', letterSpacing: '0px', fontWeight: '400' }],
        'couple-name-mobile': ['28px', { lineHeight: '34px', letterSpacing: '0px', fontWeight: '400' }],
        'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'display-lg-mobile': ['32px', { lineHeight: '38px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-lg': ['28px', { lineHeight: '34px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '600' }],
        'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['18px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['16px', { lineHeight: '22px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-md': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.25px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
  plugins: [
    forms,
    // Phone-size variants: short/tiny = short screens (iPhone SE, small Androids, browser bars showing);
    // narrow = very narrow phones (320px wide).
    plugin(({ addVariant }) => {
      addVariant('short', '@media (max-height: 720px)');
      addVariant('tiny', '@media (max-height: 580px)');
      addVariant('narrow', '@media (max-width: 359px)');
    }),
  ],
};

export default config;

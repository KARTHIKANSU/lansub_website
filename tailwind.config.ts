import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'Azeret Mono', 'var(--font-inter)', 'Courier New', 'monospace'],
        display: ['var(--font-fraunces)', 'Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        paper: '#FAFAF8',
        concrete: '#F2F2EE',
        hairline: '#DEDED8',
        carbon: '#002855',
        graphite: {
          900: '#141517',
          700: '#2E3035',
          500: '#5B5E64',
          400: '#7B7F86',
        },
        signal: {
          blue: '#0D47A1',
          blueHover: '#093680',
          vermilion: '#C83E2B',
          amber: '#B45309',
          emerald: '#156D46',
        },
        /* Legacy aliases remapped cleanly to the physical industrial studio palette */
        navy: {
          950: '#002855',
          900: '#141517',
          800: '#00356B',
          700: '#2E3035',
        },
        cobalt: {
          50: '#F2F2EE',
          100: '#E8E8E2',
          200: '#DEDED8',
          500: '#0D47A1',
          600: '#0D47A1',
          700: '#093680',
        },
        telemetry: {
          400: '#7BA4E0',
          500: '#0D47A1',
          600: '#093680',
        },
      },
      transitionTimingFunction: {
        weighted: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      boxShadow: {
        enterprise: '0 1px 2px 0 rgba(20, 21, 23, 0.04)',
        mega: '0 16px 36px -12px rgba(17, 18, 20, 0.12)',
        'cobalt-glow': '0 1px 2px 0 rgba(13, 71, 161, 0.18)',
      },
    },
  },
  plugins: [],
};

export default config;

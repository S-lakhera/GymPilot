import formsPlugin from '@tailwindcss/forms';
import typographyPlugin from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Noir Iron surface ladder
        noir: {
          950: '#0B0B0C', // Canvas Black
          900: '#141416', // Elevated Surface (cards, modals, drawers)
          800: '#1E1E22', // Interactive Surface (inputs, secondary buttons, row hovers)
          700: '#27272A', // Crisp Hairline Border
        },
        // Cherry Crimson primary brand action color
        cherry: {
          DEFAULT: '#C8102E',
          hover: '#E01536',
        },
        smoke: '#8A8D93',

        // Unified dark semantic aliases (backwards-compatible with existing class names)
        brand: {
          dark: '#0B0B0C',
          card: '#141416',
          surface: '#1E1E22',
          border: '#27272A',
          muted: '#8A8D93',
        },
        // Accents (cherry + semantic emerald/lime preserved where needed)
        emerald: {
          accent: '#34D399',
          dark: '#10B981',
          light: '#6EE7B7',
        },
        lime: {
          accent: '#A3E635',
          dark: '#84CC16',
        },
        // Unified Noir Iron workspace surfaces
        workspace: {
          DEFAULT: '#0B0B0C',
          card: '#141416',
          surface: '#1E1E22',
          border: '#27272A',
          hover: '#1E1E22',
        },
        // Typography tokens
        text: {
          primary: '#F4F4F5',
          secondary: '#8A8D93',
          muted: '#8A8D93',
          inverted: '#F4F4F5',
        },
        // Semantic statuses (strictly separated from #C8102E)
        status: {
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#FB7185',
          info: '#38BDF8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: [
          ['Barlow Condensed', 'Inter', 'sans-serif'],
          { letterSpacing: '0.025em' },
        ],
      },
      letterSpacing: {
        display: '0.025em',
        'display-sub': '0.03em',
      },
      borderRadius: {
        card: '0.75rem',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 0 0 1px rgba(39, 39, 42, 0.9)',
        'card-hover': '0 0 0 1px rgba(63, 63, 70, 1)',
        'cherry-glow': '0 0 24px rgba(200, 16, 46, 0.25)',
      },
    },
  },
  plugins: [formsPlugin, typographyPlugin],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        stone: {
          10: '#fffefc',
          105: '#f1f0ed',
          150: '#e9e7e2',
          205: '#e5e0d8',
          250: '#d8d2c8',
          350: '#a9a29a',
          805: '#2b2824',
          850: '#211f1c',
          905: '#171512'
        },
        violet: {
          750: '#6d28d9',
          850: '#4c1d95'
        },
        emerald: {
          805: '#065f46',
          850: '#064e3b'
        },
        amber: {
          205: '#fde8aa',
          850: '#78350f'
        },
        red: {
          850: '#7f1d1d'
        },
        indigo: {
          150: '#dbe4ff'
        }
      },
      boxShadow: {
        xs: '0 1px 2px rgba(15, 23, 42, 0.06)'
      }
    }
  },
  plugins: []
};

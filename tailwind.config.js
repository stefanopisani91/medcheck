/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        wash: 'var(--wash)',
        line: 'var(--line)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        accent: 'var(--accent)',
        'accent-wash': 'var(--accent-wash)',
        high: 'var(--high)',
        'high-wash': 'var(--high-wash)',
        mod: 'var(--mod)',
        'mod-wash': 'var(--mod-wash)',
        drop: 'var(--drop)',
        'drop-wash': 'var(--drop-wash)',
        prodrug: 'var(--prodrug)',
        'prodrug-wash': 'var(--prodrug-wash)',
      },
      fontFamily: {
        sans: [
          '"Instrument Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          '"IBM Plex Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};

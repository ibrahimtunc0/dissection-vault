/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        elevated: 'var(--bg-elevated)',
        subtle: 'var(--bg-subtle)',
        hairline: 'var(--border-hairline)',
        strong: 'var(--border-strong)',
        ink: 'var(--text-primary)',
        ash: 'var(--text-secondary)',
        muted: 'var(--text-muted)',
        vermilion: 'var(--accent-vermilion)',
        celadon: 'var(--accent-celadon)',
        amber: 'var(--accent-amber)',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', '"Newsreader"', 'Georgia', 'serif'],
        reading: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        sharp: '2px',
      },
    },
  },
  plugins: [],
};

import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1B1F23',
        paper: '#F7F7F5',
        slate: '#4B5563',
        accent: '#2F6F4E',
        accentSoft: '#E6F0EA',
        danger: '#B3452C',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
      },
    },
  },
  plugins: [],
};
export default config;

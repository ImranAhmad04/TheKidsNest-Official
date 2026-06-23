import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#ffffff',
        foreground: '#1a1a1a',
        primary: '#4f46e5',
        secondary: '#10b981',
        accent: '#f59e0b',
        neutral: '#6b7280',
      },
    },
  },
  plugins: [],
}
export default config

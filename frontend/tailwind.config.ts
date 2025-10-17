import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00a884',
        'primary-dark': '#008069',
        'primary-light': '#d1f4cc',
        'bg-main': '#111b21',
        'bg-chat': '#0b141a',
        'bg-panel': '#202c33',
        'bg-hover': '#2a3942',
        'text-primary': '#e9edef',
        'text-secondary': '#8696a0',
        'border-main': '#2a3942',
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}
export default config

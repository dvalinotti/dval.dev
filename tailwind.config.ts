import type { Config } from 'tailwindcss'
import typography from '@tailwindcss/typography'
import defaultTheme from 'tailwindcss/defaultTheme'

export default {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Allo', ...defaultTheme.fontFamily.sans]
      }
    }
  },
  plugins: [typography]
} satisfies Config

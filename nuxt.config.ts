import { headScript } from './head-script'

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  telemetry: false,

  modules: [
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/eslint',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/sitemap',
    '@nuxtjs/plausible',
    '@vite-pwa/nuxt'
  ],

  app: {
    head: {
      titleTemplate: '%s | Dan Valinotti',
      htmlAttrs: {
        lang: 'en'
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.png' }],
      script: [{ innerHTML: headScript, tagPriority: 'critical' }]
    }
  },

  css: ['~/assets/css/index.css'],

  site: {
    url: 'https://dval.dev'
  },

  plausible: {
    domain: 'dval.dev',
    ignoredHostnames: ['localhost']
  },

  pwa: {
    devOptions: {
      enabled: false
    },
    registerType: 'autoUpdate',
    // Precache payloads only, and never answer an unknown URL with the home page.
    // The module's defaults show returning visitors "/" when they open a new post.
    generateSW: {
      globPatterns: [],
      navigateFallback: undefined
    },
    manifest: {
      name: 'dval.dev',
      short_name: 'dval.dev',
      description: "Dan Valinotti's personal website",
      theme_color: '#0078c0'
    }
  },

  image: {
    // Nuxt Image 2 dropped this size from its defaults.
    screens: { xs: 320 },
    cloudinary: {
      baseURL: 'https://res.cloudinary.com/djrhjpihn/image/upload/'
    }
  },

  content: {},

  hooks: {
    // GSAP is only for the home page intro. Without this, every visit fetches it.
    'build:manifest': (manifest) => {
      for (const [key, item] of Object.entries(manifest)) {
        if (key.includes('node_modules/gsap/')) {
          item.prefetch = false
          item.preload = false
        }
      }
    }
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/assets/scss/variables" as *;'
        }
      }
    }
  }
})

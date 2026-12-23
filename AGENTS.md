# AGENTS.md

This file provides guidance to coding agents when working with code in this repository. `CLAUDE.md` is a symlink to this file.

## Project Overview

Personal website and blog for Dan Valinotti at dval.dev. Built with Nuxt 4 (Vue 3) and statically generated.

## Commands

- `yarn dev` — dev server with hot reload at localhost:3000
- `yarn build` — production build
- `yarn generate` — generate static site
- `yarn preview` — preview generated site
- `yarn lint` — run ESLint

## Architecture

- **Framework**: Nuxt 4 (Vue 3) with static generation via `nuxi generate`
- **Language**: TypeScript with `<script setup lang="ts">` throughout
- **Content**: Blog posts and project pages are Markdown files in `content/` managed by `@nuxt/content` v3. Collections defined in `content.config.ts`. Content queried via `queryCollection()`.
- **Styling**: TailwindCSS (with `@tailwindcss/typography` plugin, dark mode via `class` strategy) + SCSS variables in `app/assets/scss/variables.scss`
- **Font**: Allo for all text except the nav logo (Rock Salt) and code. Files and the rebuild command are in `app/assets/fonts/README.md`; declarations in `app/assets/css/fonts.css`.
- **Home intro**: `head-script.ts` (inlined in `<head>`) sets the theme and decides whether the intro plays; `app/composables/useHeroIntro.ts` plays it with GSAP. Elements are marked with `data-intro`, and timing lives in the `INTRO` constant.
- **Components**: Auto-imported (Nuxt default). FontAwesome icons use the `<Fa>` component name (registered via `app/plugins/fontawesome.ts`).
- **Pages**: `app/pages/blog/[slug].vue` renders individual blog posts, `app/pages/blog/tags/[slug].vue` handles tag filtering. `app/pages/projects.vue` lists projects from `content/projects/`.
- **Analytics**: Plausible.io (via `@nuxtjs/plausible` module)
- **PWA**: Enabled via `@vite-pwa/nuxt`
- **Images**: `@nuxt/image` with `<NuxtPicture>` components
- **Sitemap**: Auto-generated via `@nuxtjs/sitemap`

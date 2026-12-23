<template>
  <main class="bg-white dark:bg-gray-900 overflow-y-hidden">
    <NavMenu :show="showMenu" :items="navItems" @close="toggleShowMenu" />
    <NavBar
      data-intro="rest"
      :items="navItems"
      @show-menu="toggleShowMenu" />
    <div class="page">
      <slot />
    </div>
    <Footer data-intro="rest" :items="navItems" />
    <Modal :show="showModal" @close="toggleShowModal">
      <div class="flex flex-col justify-center items-center">
        <DoorButton />
        <p class="text-2xl font-bold mt-4 dark:text-white">
          The door beckons.
        </p>
      </div>
    </Modal>
  </main>
</template>

<script setup lang="ts">
import * as koco from 'ko-co'
import alloUrl from '~/assets/fonts/AlloVariableFriendly-latin.woff2?url'

// Server only: in the browser this URL is absolute and would be added twice.
if (import.meta.server) {
  useHead({
    link: [
      {
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        crossorigin: 'anonymous',
        href: alloUrl
      }
    ]
  })
}

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'Blog', path: '/blog' },
  { label: 'Projects', path: '/projects' },
  { label: 'Experience', path: '/experience' },
  { label: 'Photos', path: '/photos' },
  { label: 'Contact', path: '/contact' }
]

const showMenu = ref(false)
const showModal = ref(false)

function toggleShowMenu() {
  showMenu.value = !showMenu.value
}

function toggleShowModal() {
  showModal.value = !showModal.value
}

onMounted(() => {
  koco.addSupportForTheKonamiCode()
  window.addEventListener('konamicode', toggleShowModal)
})

onBeforeUnmount(() => {
  window.removeEventListener('konamicode', toggleShowModal)
})
</script>

<style lang="scss">
html {
  font-size: 16px;
  word-spacing: 1px;
  -ms-text-size-adjust: 100%;
  -webkit-text-size-adjust: 100%;
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
}

.button--green {
  display: inline-block;
  border-radius: 4px;
  border: 1px solid #3b8070;
  color: #3b8070;
  text-decoration: none;
  padding: 10px 30px;
}

.button--green:hover {
  color: #fff;
  background-color: #3b8070;
}

.button--grey {
  display: inline-block;
  border-radius: 4px;
  border: 1px solid #35495e;
  color: #35495e;
  text-decoration: none;
  padding: 10px 30px;
  margin-left: 15px;
}

.button--grey:hover {
  color: #fff;
  background-color: #35495e;
}
.page {
  padding-top: 90px;
}
</style>

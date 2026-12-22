<template>
  <div class="container mx-auto px-4 max-w-4xl">
    <div>
      <h1 class="h-underline page-header dark:text-white">Projects</h1>
      <section
        v-if="newProjects.length"
        id="new"
        class="new-panel rounded-xl p-5 mb-8">
        <h2 class="text-2xl font-bold mb-3 dark:text-white">
          <span class="new-highlight">New!</span>
        </h2>
        <ul class="flex-col-start w-full">
          <li
            v-for="project in newProjects"
            :key="project.path"
            class="pb-6 last:pb-0 w-full">
            <ProjectCard :project="project" show-category class="bg-white" />
          </li>
        </ul>
      </section>
      <section id="professional">
        <h2 class="text-2xl font-bold mb-3 dark:text-white">Professional</h2>
        <ul class="flex-col-start w-full">
          <li
            v-for="(project, index) in filterProjects('professional')"
            :key="index"
            class="pb-6 w-full">
            <ProjectCard :project="project" />
          </li>
        </ul>
      </section>
      <section id="personal">
        <h2 class="text-2xl font-bold mb-3 dark:text-white">Personal</h2>
        <ul class="flex-col-start w-full">
          <li
            v-for="(project, index) in filterProjects('personal')"
            :key="index"
            class="pb-6 w-full">
            <ProjectCard :project="project" />
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data: projects } = await useAsyncData('projects', () =>
  queryCollection('projects').order('position', 'ASC').all()
)

// Projects marked isNew show only in the "New!" section, never in their tag's section.
const newProjects = computed(() =>
  (projects.value || []).filter((project) => project.isNew)
)

function filterProjects(tag: string) {
  return (projects.value || []).filter(
    (project) => project.tag === tag && !project.isNew
  )
}

useHead({
  title: 'Projects',
  meta: [
    {
      name: 'description',
      content: 'Latest professional and personal projects from Dan Valinotti'
    }
  ]
})
</script>

<style lang="scss" scoped>
.new-panel {
  background-color: #e6f2fa;
}
.dark .new-panel {
  background-color: rgb(12 45 72);
}

// A highlighter stroke behind the "New!" heading, drawn once on page load.
.new-highlight {
  --highlight-color: #ffd84d;
  padding: 0 0.2em;
  background: linear-gradient(var(--highlight-color), var(--highlight-color))
    no-repeat 0 85% / 100% 40%;
  animation: highlight-swipe 0.7s 0.3s ease-out both;
}
.dark .new-highlight {
  --highlight-color: rgb(0 120 191 / 70%);
}

@keyframes highlight-swipe {
  from {
    background-size: 0 40%;
  }
  to {
    background-size: 100% 40%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .new-highlight {
    animation: none;
  }
}
</style>

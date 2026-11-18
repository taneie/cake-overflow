<script setup lang="ts">
import { computed } from 'vue'
import type { CakeTaskDto } from 'shared'

const props = defineProps<{
  cakeTask: CakeTaskDto
  actionLabel?: string
}>()

const emit = defineEmits<{
  complete: [taskId: string]
}>()

const typePalettes: Record<
  CakeTaskDto['cake']['type'],
  {
    frosting: string
    sponge: string
    base: string
    cream: string
    cherry: string
  }
> = {
  shortcake: {
    frosting: '#ffd6e3',
    sponge: '#ffc6a8',
    base: '#8a5a68',
    cream: '#fffaf3',
    cherry: '#ff5f8d',
  },
  opera: {
    frosting: '#7a4f46',
    sponge: '#c79b72',
    base: '#4a2e31',
    cream: '#f8dfba',
    cherry: '#d84d7b',
  },
  roll: {
    frosting: '#fff1b8',
    sponge: '#f6bfa7',
    base: '#9c6c5f',
    cream: '#fffaf3',
    cherry: '#f05b7f',
  },
  tart: {
    frosting: '#ffb3c7',
    sponge: '#f7cf87',
    base: '#b47842',
    cream: '#fff6dc',
    cherry: '#d84266',
  },
  mousse: {
    frosting: '#c998e0',
    sponge: '#f4c3e6',
    base: '#6a4d84',
    cream: '#fdf1ff',
    cherry: '#e33f6f',
  },
  cheesecake: {
    frosting: '#fff2a8',
    sponge: '#ffd889',
    base: '#a8723e',
    cream: '#fffbe4',
    cherry: '#ff8a5c',
  },
  montblanc: {
    frosting: '#d7a564',
    sponge: '#f0cf9b',
    base: '#77513b',
    cream: '#fff5dc',
    cherry: '#b87533',
  },
  pancake: {
    frosting: '#f6cf7a',
    sponge: '#f7bc63',
    base: '#9f6a3c',
    cream: '#fff6d6',
    cherry: '#e66f4e',
  },
  cupcake: {
    frosting: '#8bdcc6',
    sponge: '#ffd0dd',
    base: '#5d95b8',
    cream: '#f4fffb',
    cherry: '#ff5f8d',
  },
  baumkuchen: {
    frosting: '#f0c98c',
    sponge: '#d99b5f',
    base: '#875b35',
    cream: '#fff0cc',
    cherry: '#c26843',
  },
}

const colorPatterns = [
  {
    frosting: '#ffb7d2',
    sponge: '#ffd4a3',
    base: '#8a5a68',
    cream: '#fff7ea',
    cherry: '#ff5f8d',
  },
  {
    frosting: '#9fe7d0',
    sponge: '#c7f0e3',
    base: '#4e8f80',
    cream: '#f7fffb',
    cherry: '#ff8a5c',
  },
  {
    frosting: '#c9b6ff',
    sponge: '#f0d6ff',
    base: '#6a4d84',
    cream: '#fff6ff',
    cherry: '#d84d7b',
  },
  {
    frosting: '#ffe58f',
    sponge: '#ffd0a6',
    base: '#9f6a3c',
    cream: '#fff9dc',
    cherry: '#e66f4e',
  },
  {
    frosting: '#a9d8ff',
    sponge: '#d3efff',
    base: '#5d7fa8',
    cream: '#f7fcff',
    cherry: '#ff7aa2',
  },
] as const

function hashText(value: string): number {
  return [...value].reduce((hash, character) => (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0, 7)
}

const palette = computed(() => {
  const colorPattern = colorPatterns[Math.abs(hashText(props.cakeTask.task.id)) % colorPatterns.length]
  const basePalette = {
    ...typePalettes[props.cakeTask.cake.type],
    ...colorPattern,
  }

  if (props.cakeTask.cake.mood === 'critical') {
    return {
      ...basePalette,
      frosting: '#ff7aa2',
      cherry: '#e33f6f',
    }
  }

  if (props.cakeTask.cake.mood === 'ominous') {
    return {
      ...basePalette,
      frosting: '#ffe083',
      cherry: '#d84d7b',
    }
  }

  return basePalette
})
</script>

<template>
  <button
    class="dynamic-cake"
    :class="{ 'dynamic-cake--completed': props.cakeTask.task.status === 'completed' }"
    type="button"
    :aria-label="props.actionLabel ?? `${props.cakeTask.task.title}を完了`"
    @click="emit('complete', props.cakeTask.task.id)"
  >
    <svg class="dynamic-cake__image" viewBox="0 0 180 150" role="img" aria-hidden="true">
      <ellipse cx="90" cy="132" rx="72" ry="12" fill="#d9f4ea" />
      <path d="M35 61c0-22 24-39 55-39s55 17 55 39v54H35Z" :fill="palette.sponge" />
      <path d="M35 61c0 14 24 25 55 25s55-11 55-25-24-25-55-25-55 11-55 25Z" :fill="palette.frosting" />
      <path d="M46 84h88v32H46Z" :fill="palette.base" opacity="0.9" />
      <path
        d="M48 65c10 9 19 9 29 0 10 9 20 9 30 0 10 9 20 9 30 0v22c-8 8-17 8-27 0-10 8-20 8-30 0-10 8-20 8-32 0Z"
        :fill="palette.cream"
      />
      <circle cx="90" cy="29" r="9" :fill="palette.cherry" />
      <path d="M91 23c6-10 15-10 21-3" fill="none" stroke="#4d7b55" stroke-width="4" stroke-linecap="round" />
      <path d="M48 102h84" fill="none" stroke="#fff7fb" stroke-width="7" stroke-linecap="round" opacity="0.78" />
    </svg>
    <span class="dynamic-cake__title">{{ props.cakeTask.task.title }}</span>
  </button>
</template>

<style scoped>
.dynamic-cake {
  display: grid;
  position: relative;
  width: clamp(7.25rem, 15vw, 12rem);
  min-height: 12.25rem;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #3b2942;
  cursor: pointer;
  filter: drop-shadow(0 14px 18px rgb(216 77 123 / 18%));
  font: inherit;
  letter-spacing: 0;
  padding: 0;
  transition:
    transform 180ms ease,
    filter 180ms ease;
}

.dynamic-cake:hover {
  transform: translateY(-4px) rotate(-1deg);
  filter: drop-shadow(0 18px 22px rgb(216 77 123 / 24%));
}

.dynamic-cake--completed {
  opacity: 0.58;
}

.dynamic-cake__image {
  width: 100%;
  max-width: 11rem;
}

.dynamic-cake__title {
  position: absolute;
  right: 0.45rem;
  bottom: 1.2rem;
  left: 0.45rem;
  display: -webkit-box;
  overflow: hidden;
  border: 1px solid rgb(255 255 255 / 78%);
  border-radius: 8px;
  background: rgb(255 255 255 / 88%);
  box-shadow: 0 8px 16px rgb(59 41 66 / 10%);
  color: #3b2942;
  font-size: 0.76rem;
  font-weight: 900;
  line-height: 1.25;
  overflow-wrap: anywhere;
  padding: 0.34rem 0.45rem;
  text-align: center;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

@media (max-width: 720px) {
  .dynamic-cake {
    width: clamp(6.4rem, 29vw, 8.5rem);
    min-height: 9.25rem;
  }

  .dynamic-cake__image {
    max-width: 7.8rem;
  }

  .dynamic-cake__title {
    right: 0.25rem;
    bottom: 0.8rem;
    left: 0.25rem;
    font-size: 0.68rem;
    padding: 0.28rem 0.34rem;
  }
}

@media (max-width: 420px) {
  .dynamic-cake {
    width: clamp(5.65rem, 34vw, 7.1rem);
    min-height: 8.1rem;
  }

  .dynamic-cake__image {
    max-width: 6.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dynamic-cake { transition: none; }
  .dynamic-cake:hover { transform: none; }
}
</style>

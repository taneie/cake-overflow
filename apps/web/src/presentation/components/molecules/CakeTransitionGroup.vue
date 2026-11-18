<script setup lang="ts">
import { computed } from 'vue'
import { usePreferredReducedMotion } from '@vueuse/core'

withDefaults(defineProps<{ tag?: string }>(), { tag: 'section' })
const reducedMotion = usePreferredReducedMotion()
const duration = computed(() => reducedMotion.value === 'reduce' ? 1 : 680)
const crumbColors = ['#ef77a0', '#7ccdb2', '#f1c864', '#b49bdf', '#f9a67f', '#83bddb']

function prepareRemoval(element: Element): void {
  element.setAttribute('aria-hidden', 'true')
  element.querySelectorAll('button').forEach((button) => { button.disabled = true })
  if (reducedMotion.value === 'reduce') return

  for (let index = 0; index < crumbColors.length; index++) {
    const crumb = document.createElement('i')
    const angle = (index / crumbColors.length) * Math.PI * 2
    crumb.className = 'cake-crumb'
    crumb.style.setProperty('--crumb-x', `${Math.cos(angle) * (48 + index * 6)}px`)
    crumb.style.setProperty('--crumb-y', `${Math.sin(angle) * 65 - 28}px`)
    crumb.style.setProperty('--crumb-spin', `${index % 2 ? 230 : -190}deg`)
    crumb.style.backgroundColor = crumbColors[index]!
    element.appendChild(crumb)
  }
}
</script>

<template>
  <TransitionGroup name="cake-bite" :tag="tag" :duration="{ enter: 360, leave: duration }" @before-leave="prepareRemoval">
    <slot />
  </TransitionGroup>
</template>

<style scoped>
:deep(.cake-bite-leave-active) {
  pointer-events: none;
  animation: none !important;
}

:deep(.cake-bite-leave-active .dynamic-cake) {
  pointer-events: none;
  animation: cake-finish 620ms cubic-bezier(0.3, 0, 0.2, 1) both;
}

:deep(.cake-bite-leave-active .dynamic-cake__image) {
  animation: cake-nibble 580ms steps(1, end) both;
}

:deep(.cake-bite-leave-active .dynamic-cake__title) {
  transition: opacity 160ms ease;
  opacity: 0;
}

:deep(.cake-crumb) {
  position: absolute;
  z-index: 2;
  top: 46%;
  left: 50%;
  width: 8px;
  height: 5px;
  border-radius: 2px;
  pointer-events: none;
  animation: cake-crumb-pop 620ms ease-out both;
}

@keyframes cake-finish {
  0% { opacity: 1; transform: scale(1) rotate(0); }
  18% { opacity: 1; transform: scale(1.12, 0.92) rotate(-5deg); }
  45% { opacity: 1; transform: scale(0.85, 1.05) rotate(7deg); }
  100% { opacity: 0; transform: translateY(-28px) scale(0.05) rotate(-18deg); }
}

@keyframes cake-nibble {
  0% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
  22% { clip-path: polygon(0 0, 72% 0, 71% 19%, 83% 23%, 78% 34%, 100% 39%, 100% 100%, 0 100%); }
  48% { clip-path: polygon(0 15%, 19% 22%, 13% 32%, 28% 38%, 25% 49%, 64% 39%, 74% 53%, 100% 52%, 100% 100%, 0 100%); }
  76%, 100% { clip-path: polygon(13% 59%, 33% 65%, 46% 58%, 57% 73%, 76% 65%, 90% 76%, 100% 100%, 0 100%); }
}

@keyframes cake-crumb-pop {
  0%, 12% { opacity: 0; transform: translate(-50%, -50%) scale(0); }
  28% { opacity: 1; }
  100% { opacity: 0; transform: translate(var(--crumb-x), var(--crumb-y)) rotate(var(--crumb-spin)) scale(0.4); }
}

@media (prefers-reduced-motion: reduce) {
  :deep(.cake-bite-leave-active .dynamic-cake),
  :deep(.cake-bite-leave-active .dynamic-cake__image) { animation: none; }
  :deep(.cake-bite-leave-active) { opacity: 0; }
}
</style>

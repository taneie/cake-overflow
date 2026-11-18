<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Pause, Play, Plus } from '@lucide/vue'
import { useDocumentVisibility, useElementVisibility, useIntervalFn, usePreferredReducedMotion } from '@vueuse/core'
import type { CakeTaskDto } from 'shared'
import CakeTransitionGroup from '../molecules/CakeTransitionGroup.vue'
import DynamicCake from '../molecules/DynamicCake.vue'

const props = defineProps<{ paused: boolean }>()
const emit = defineEmits<{ 'update:paused': [value: boolean] }>()
const root = ref<HTMLElement | null>(null)
const visible = useElementVisibility(root)
const visibility = useDocumentVisibility()
const reducedMotion = usePreferredReducedMotion()
const running = computed(() => !props.paused && reducedMotion.value !== 'reduce')
const active = computed(() => running.value && visible.value && visibility.value === 'visible')
const eatenCount = ref(0)
let sequence = 0

const seats = [
  { left: 8, top: 20, mobileLeft: 12, mobileTop: 26, rotation: -12 },
  { left: 92, top: 23, mobileLeft: 50, mobileTop: 18, rotation: 10 },
  { left: 13, top: 72, mobileLeft: 88, mobileTop: 28, rotation: -6 },
  { left: 88, top: 72, mobileLeft: 32, mobileTop: 65, rotation: 12 },
  { left: 6, top: 46, mobileLeft: 70, mobileTop: 67, rotation: 6 },
  { left: 95, top: 48, mobileLeft: 10, mobileTop: 72, rotation: -10 },
  { left: 26, top: 90, mobileLeft: 89, mobileTop: 73, rotation: -8 },
  { left: 76, top: 90, mobileLeft: 50, mobileTop: 73, rotation: 8 },
]

function createCake(seat: number) {
  const id = `playground-${sequence++}`
  const timestamp = new Date().toISOString()
  const cakeTask: CakeTaskDto = {
    task: { id, title: 'ひとくちケーキ', dueAt: timestamp, priority: 'low', status: 'open', growthCount: 0, parentTaskId: null, createdAt: timestamp, updatedAt: timestamp, completedAt: null },
    cake: { id: `cake-${id}`, taskId: id, type: 'shortcake', mood: 'sweet', colorTone: 'berry', decorations: [], corruptionLevel: 0 },
    growth: { taskId: id, lastGrowthAt: null, nextGrowthAt: timestamp, growthStage: 'dormant', reason: 'お試し用のケーキ' },
  }
  return { id, seat, cakeTask }
}

const cakes = ref(Array.from({ length: 5 }, (_, index) => createCake(index)))

function addCake(): void {
  if (cakes.value.length >= seats.length) return
  const used = new Set(cakes.value.map((cake) => cake.seat))
  const seat = seats.findIndex((_, index) => !used.has(index))
  cakes.value.push(createCake(seat))
}

function eatCake(id: string): void {
  if (!cakes.value.some((cake) => cake.id === id)) return
  cakes.value = cakes.value.filter((cake) => cake.id !== id)
  eatenCount.value++
}

function addAutomaticCake(): void {
  if (!active.value || !root.value) return
  const bounds = root.value.getBoundingClientRect()
  if (bounds.bottom <= 0 || bounds.top >= window.innerHeight || document.hidden) return
  addCake()
}

const { pause, resume } = useIntervalFn(addAutomaticCake, 4500, { immediate: false })
watch([active, () => cakes.value.length < seats.length], ([animate, room]) => {
  if (animate && room) resume()
  else pause()
}, { immediate: true })
</script>

<template>
  <div ref="root" class="cake-playground" :class="{ 'cake-playground--paused': !active }">
    <CakeTransitionGroup tag="div" class="cake-playground__scene" aria-label="お試しケーキ">
      <div
        v-for="cake in cakes"
        :key="cake.id"
        class="cake-playground__item"
        :style="{
          '--cake-left': `${seats[cake.seat]!.left}%`,
          '--cake-top': `${seats[cake.seat]!.top}%`,
          '--cake-mobile-left': `${seats[cake.seat]!.mobileLeft}%`,
          '--cake-mobile-top': `${seats[cake.seat]!.mobileTop}%`,
          '--cake-rotation': `${seats[cake.seat]!.rotation}deg`,
          '--float-delay': `${cake.seat * -0.7}s`,
        }"
      >
        <div class="cake-playground__float">
          <DynamicCake :cake-task="cake.cakeTask" action-label="お試しケーキを食べる" @complete="eatCake(cake.id)" />
        </div>
      </div>
    </CakeTransitionGroup>

    <div class="cake-playground__controls">
      <span class="cake-playground__score" role="status" aria-live="polite" aria-atomic="true">
        <span>ひとくち</span> <strong>{{ String(eatenCount).padStart(2, '0') }}</strong>
      </span>
      <button type="button" class="cake-playground__tool" :disabled="cakes.length >= seats.length" title="ケーキをおかわり" aria-label="ケーキをおかわり" @click="addCake">
        <Plus :size="18" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="cake-playground__tool"
        :aria-pressed="paused"
        :aria-label="paused ? '動きを再開' : '動きを一時停止'"
        :title="reducedMotion === 'reduce' ? '動きを減らす設定が有効です' : paused ? '動きを再開' : '動きを一時停止'"
        :disabled="reducedMotion === 'reduce'"
        @click="emit('update:paused', !paused)"
      >
        <Play v-if="paused" :size="16" aria-hidden="true" />
        <Pause v-else :size="16" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.cake-playground {
  position: absolute;
  z-index: 1;
  inset: 0;
  pointer-events: none;
}

.cake-playground__scene {
  position: absolute;
  inset: 0 0 4rem;
  transform: translate3d(var(--scene-x, 0px), var(--scene-y, 0px), 0);
  transition: transform 240ms ease-out;
}

.cake-playground__item {
  position: absolute;
  top: var(--cake-top);
  left: var(--cake-left);
  width: 9rem;
  transform: translate(-50%, -50%) rotate(var(--cake-rotation));
  animation: playground-arrive 500ms cubic-bezier(0.2, 1.4, 0.4, 1) both;
  pointer-events: auto;
}

.cake-playground__float {
  animation: cake-drift 4.8s ease-in-out infinite;
  animation-delay: var(--float-delay);
}

.cake-playground :deep(.dynamic-cake) {
  width: 100%;
  min-height: 0;
  aspect-ratio: 1;
  touch-action: manipulation;
}

.cake-playground :deep(.dynamic-cake__title) { display: none; }
.cake-playground :deep(.dynamic-cake:focus-visible) { outline: 3px dashed #bb3966; outline-offset: 2px; }

.cake-playground__controls {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  transform: translateX(-50%);
  pointer-events: auto;
}

.cake-playground__score {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 8.4rem;
  min-height: 44px;
  padding-inline: 1rem;
  border: 1px solid #edd5df;
  border-radius: 8px;
  background: #fffdfd;
  color: #78677f;
  font-size: 0.75rem;
}

.cake-playground__score strong { color: #bb3966; font-size: 1.25rem; font-variant-numeric: tabular-nums; }

.cake-playground__tool {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border: 1px solid #edd5df;
  border-radius: 8px;
  background: #ffffff;
  color: #bb3966;
  cursor: pointer;
}

.cake-playground__tool:hover:not(:disabled) { background: #ffe7ef; }
.cake-playground__tool:focus-visible { outline: 3px solid #bb3966; outline-offset: 3px; }
.cake-playground__tool:disabled { opacity: 0.45; cursor: default; }
.cake-playground--paused .cake-playground__float { animation-play-state: paused; }
.cake-playground--paused .cake-playground__scene { transform: none; transition: none; }

@keyframes cake-drift {
  0%, 100% { transform: translateY(0) rotate(-3deg); }
  50% { transform: translateY(-16px) rotate(4deg); }
}

@keyframes playground-arrive {
  from { opacity: 0; transform: translate(-50%, -30%) rotate(var(--cake-rotation)) scale(0.4); }
  to { opacity: 1; transform: translate(-50%, -50%) rotate(var(--cake-rotation)) scale(1); }
}

@media (max-width: 1100px) {
  .cake-playground__item { width: 7rem; }
}

@media (max-width: 760px) {
  .cake-playground__item { width: 5rem; }
}

@media (max-width: 520px) {
  .cake-playground { position: relative; width: 100%; height: 12.5rem; margin-top: 0.5rem; }
  .cake-playground__scene { bottom: 4rem; }
  .cake-playground__item { top: var(--cake-mobile-top); left: var(--cake-mobile-left); width: 4.5rem; }
  .cake-playground__controls { bottom: 0.75rem; }
}

@media (prefers-reduced-motion: reduce) {
  .cake-playground__float, .cake-playground__item { animation: none; }
  .cake-playground__scene { transform: none; transition: none; }
}
</style>

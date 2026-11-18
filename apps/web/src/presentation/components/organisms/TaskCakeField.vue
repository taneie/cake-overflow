<script setup lang="ts">
import { computed } from 'vue'
import type { CakeTaskDto } from 'shared'
import { MAX_VISIBLE_CAKES } from '../../../domain/growth/model/growthLimits'
import { getTaskFamilyId } from '../../../domain/task/model/task'
import DynamicCake from '../molecules/DynamicCake.vue'
import CakeTransitionGroup from '../molecules/CakeTransitionGroup.vue'

const props = defineProps<{
  cakeTasks: CakeTaskDto[]
}>()

const emit = defineEmits<{
  complete: [taskId: string]
}>()

type CakePlacement = {
  cakeTask: CakeTaskDto
  top: number
  left: number
  rotation: number
  scale: number
  zIndex: number
}

type CakePosition = Omit<CakePlacement, 'cakeTask'>

function createRandomPosition(id: string, index: number): CakePosition {
  let seed = [...id].reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) >>> 0, 7)
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  return {
    top: 4 + random() * 92,
    left: 3 + random() * 94,
    rotation: -16 + random() * 32,
    scale: 0.86 + random() * 0.3,
    zIndex: index + 2,
  }
}

const placements = computed<CakePlacement[]>(() => {
  const result: CakePlacement[] = []
  // Share the display budget across families before adding more copies of each.
  for (let round = 0; round < MAX_VISIBLE_CAKES; round++) {
    let added = false
    for (const entry of props.cakeTasks) {
      if (round >= (entry.cakeCount ?? 1)) continue
      const id = round === 0 ? entry.task.id : `${entry.task.id}:cake:${round}`
      const cakeTask = round === 0 ? entry : { ...entry, task: { ...entry.task, id, parentTaskId: entry.task.id } }
      result.push({ cakeTask, ...createRandomPosition(id, result.length) })
      added = true
      if (result.length === MAX_VISIBLE_CAKES) return result
    }
    if (!added) break
  }
  return result
})
</script>

<template>
  <CakeTransitionGroup class="task-cake-field" aria-label="タスクケーキ一覧">
    <div
      v-for="placement in placements"
      :key="placement.cakeTask.task.id"
      class="task-cake-field__item"
      :style="{
        top: `${placement.top}%`,
        left: `${placement.left}%`,
        zIndex: placement.zIndex,
        '--cake-rotation': `${placement.rotation}deg`,
        '--cake-scale': String(placement.scale),
      }"
    >
      <DynamicCake :cake-task="placement.cakeTask" @complete="emit('complete', getTaskFamilyId(placement.cakeTask.task))" />
    </div>
  </CakeTransitionGroup>
</template>

<style scoped>
.task-cake-field {
  position: fixed;
  inset: 0;
  z-index: 2;
  overflow: visible;
  pointer-events: none;
}

.task-cake-field__item {
  position: absolute;
  pointer-events: auto;
  transform: translate(-50%, -50%) rotate(var(--cake-rotation)) scale(var(--cake-scale));
  transform-origin: center;
  animation: cake-pop 360ms cubic-bezier(0.2, 1.35, 0.34, 1) both;
}

@keyframes cake-pop {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(var(--cake-rotation)) scale(0.64);
  }

  to {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(var(--cake-rotation)) scale(var(--cake-scale));
  }
}

@media (max-width: 720px) {
  .task-cake-field {
    overflow: visible;
  }
}
</style>

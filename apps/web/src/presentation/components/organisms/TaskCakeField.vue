<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { CakeTaskDto } from 'shared'
import DynamicCake from '../molecules/DynamicCake.vue'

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

const positionMap = ref<Record<string, CakePosition>>({})

function createRandomPosition(index: number): CakePosition {
  return {
    top: 4 + Math.random() * 92,
    left: 3 + Math.random() * 94,
    rotation: -16 + Math.random() * 32,
    scale: 0.86 + Math.random() * 0.3,
    zIndex: index + 2,
  }
}

function syncPositions(): void {
  const nextPositions: Record<string, CakePosition> = {}

  props.cakeTasks.forEach((cakeTask, index) => {
    nextPositions[cakeTask.task.id] = positionMap.value[cakeTask.task.id] ?? createRandomPosition(index)
  })

  positionMap.value = nextPositions
}

watch(() => props.cakeTasks.map((cakeTask) => cakeTask.task.id), syncPositions, { immediate: true })

const placements = computed<CakePlacement[]>(() => {
  return props.cakeTasks.map((cakeTask, index) => {
    const position = positionMap.value[cakeTask.task.id] ?? createRandomPosition(index)
    return {
      cakeTask,
      ...position,
    }
  })
})
</script>

<template>
  <section class="task-cake-field" aria-label="タスクケーキ一覧">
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
      <DynamicCake :cake-task="placement.cakeTask" @complete="emit('complete', $event)" />
    </div>
  </section>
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

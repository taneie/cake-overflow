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
    top: 8 + Math.random() * 74,
    left: 7 + Math.random() * 82,
    rotation: -12 + Math.random() * 24,
    scale: 0.86 + Math.random() * 0.3,
    zIndex: index + 1,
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
  position: relative;
  min-height: calc(100svh - 7.5rem);
  overflow: hidden;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background:
    radial-gradient(circle at 18% 16%, rgb(255 224 131 / 45%), transparent 18rem),
    radial-gradient(circle at 82% 22%, rgb(130 216 190 / 32%), transparent 18rem),
    linear-gradient(180deg, #fffafd 0%, #f4fbff 56%, #fffdf3 100%);
  box-shadow: inset 0 0 0 12px rgb(255 255 255 / 38%);
}

.task-cake-field__item {
  position: absolute;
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
    min-height: 62rem;
    overflow: visible;
  }
}
</style>

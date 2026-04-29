<script setup lang="ts">
import { computed } from 'vue'
import type { CakeTaskDto } from 'shared'
import { getContainmentRisk, taskPriorityLabels } from '../../../domain/task/model/task'
import BaseButton from '../atoms/BaseButton.vue'
import BaseBadge from '../atoms/BaseBadge.vue'
import CakeStatusBadge from '../molecules/CakeStatusBadge.vue'
import DangerMeter from '../molecules/DangerMeter.vue'
import DueDateField from '../molecules/DueDateField.vue'

const props = defineProps<{
  cakeTask: CakeTaskDto
}>()

const emit = defineEmits<{
  complete: [taskId: string]
}>()

const now = new Date()
const risk = computed(() => getContainmentRisk(props.cakeTask.task, now))
const cakeClass = computed(() => ['cake-visual', `cake-visual--${props.cakeTask.cake.mood}`])
const cakeTypeLabels: Record<CakeTaskDto['cake']['type'], string> = {
  shortcake: 'ショートケーキ',
  opera: 'オペラ',
  roll: 'ロールケーキ',
  tart: 'タルト',
  mousse: 'ムース',
  cheesecake: 'チーズケーキ',
  montblanc: 'モンブラン',
  pancake: 'パンケーキ',
  cupcake: 'カップケーキ',
  baumkuchen: 'バウムクーヘン',
}
</script>

<template>
  <article class="cake-task-card">
    <div class="cake-task-card__visual" aria-hidden="true">
      <div :class="cakeClass">
        <span class="cake-visual__top" />
        <span class="cake-visual__middle" />
        <span class="cake-visual__base" />
      </div>
    </div>

    <div class="cake-task-card__body">
      <div class="cake-task-card__header">
        <div class="cake-task-card__title-group">
          <h2>{{ props.cakeTask.task.title }}</h2>
          <DueDateField :task="props.cakeTask.task" />
        </div>
        <CakeStatusBadge :status="props.cakeTask.task.status" :growth-stage="props.cakeTask.growth.growthStage" />
      </div>

      <p v-if="props.cakeTask.task.description" class="cake-task-card__description">
        {{ props.cakeTask.task.description }}
      </p>

      <div class="cake-task-card__meta">
        <BaseBadge>{{ taskPriorityLabels[props.cakeTask.task.priority] }}</BaseBadge>
        <BaseBadge tone="neutral">{{ cakeTypeLabels[props.cakeTask.cake.type] }}</BaseBadge>
        <BaseBadge :tone="risk >= 70 ? 'danger' : 'warn'">
          増殖 {{ props.cakeTask.task.growthCount }}
        </BaseBadge>
      </div>

      <DangerMeter :value="risk" />

      <div class="cake-task-card__footer">
        <p>{{ props.cakeTask.cake.aiSummary }}</p>
        <BaseButton
          v-if="props.cakeTask.task.status === 'open'"
          variant="primary"
          @click="emit('complete', props.cakeTask.task.id)"
        >
          完了
        </BaseButton>
      </div>
    </div>
  </article>
</template>

<style scoped>
.cake-task-card {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr);
  gap: 1rem;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background: #ffffff;
  padding: 1rem;
  box-shadow: 0 16px 36px rgb(216 77 123 / 10%);
}

.cake-task-card__visual {
  display: grid;
  min-height: 9rem;
  place-items: center;
  border-radius: 8px;
  background:
    linear-gradient(180deg, #fff6fa 0%, #ecfbf6 100%);
}

.cake-visual {
  position: relative;
  width: 6.5rem;
  height: 6.5rem;
}

.cake-visual span {
  position: absolute;
  left: 50%;
  width: 5.9rem;
  transform: translateX(-50%);
  border: 2px solid rgb(117 75 95 / 14%);
}

.cake-visual__top {
  top: 0.45rem;
  height: 2rem;
  border-radius: 50% 50% 42% 42%;
  background: #ffd6e3;
}

.cake-visual__middle {
  top: 2rem;
  height: 2.2rem;
  border-radius: 0.6rem;
  background: #ffc6a8;
}

.cake-visual__base {
  top: 3.85rem;
  height: 2rem;
  border-radius: 0.45rem 0.45rem 1rem 1rem;
  background: #8a5a68;
}

.cake-visual--restless .cake-visual__top,
.cake-visual--ominous .cake-visual__top {
  background: #ffe083;
}

.cake-visual--ominous .cake-visual__middle,
.cake-visual--critical .cake-visual__middle {
  background: #c998e0;
}

.cake-visual--critical .cake-visual__top {
  background: #ff7aa2;
}

.cake-visual--critical .cake-visual__base {
  background: #5b3a64;
}

.cake-task-card__body {
  display: grid;
  min-width: 0;
  gap: 0.85rem;
}

.cake-task-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.cake-task-card__title-group {
  display: grid;
  min-width: 0;
  gap: 0.35rem;
}

.cake-task-card h2 {
  margin: 0;
  color: #3b2942;
  font-size: 1.14rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.cake-task-card__description {
  margin: 0;
  color: #6f6177;
  line-height: 1.55;
}

.cake-task-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.cake-task-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.cake-task-card__footer p {
  margin: 0;
  color: #78677f;
  font-size: 0.9rem;
}

@media (max-width: 720px) {
  .cake-task-card {
    grid-template-columns: 1fr;
  }

  .cake-task-card__header,
  .cake-task-card__footer {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>

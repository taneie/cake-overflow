<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import type { CreateTaskInput } from 'shared'
import { useTaskStore } from '../../app/store/taskStore'
import BaseBadge from '../components/atoms/BaseBadge.vue'
import DashboardTemplate from '../components/templates/DashboardTemplate.vue'
import DailyContainmentReport from '../components/organisms/DailyContainmentReport.vue'
import GrowthAlertPanel from '../components/organisms/GrowthAlertPanel.vue'
import TaskCreateForm from '../components/organisms/TaskCreateForm.vue'

const taskStore = useTaskStore()

const activeCount = computed(() => taskStore.activeTasks.length)
const completedCount = computed(() => taskStore.completedTasks.length)

onMounted(() => {
  void taskStore.loadTasks()
})

function createTask(input: CreateTaskInput): void {
  void taskStore.createTask(input)
}

function growExpiredTasks(): void {
  void taskStore.growExpiredTasks()
}
</script>

<template>
  <DashboardTemplate title="冷蔵メモ">
    <template #header-action>
      <BaseBadge :tone="taskStore.highestRisk >= 80 ? 'danger' : 'good'">
        あふれ度 {{ Math.round(taskStore.highestRisk) }}%
      </BaseBadge>
      <RouterLink class="memo-link" to="/dashboard">ダッシュボード</RouterLink>
      <RouterLink class="memo-link" to="/tasks">Task画面</RouterLink>
    </template>

    <template #aside>
      <TaskCreateForm @submit-task="createTask" />
      <DailyContainmentReport
        :active-count="activeCount"
        :completed-count="completedCount"
        :highest-risk="taskStore.highestRisk"
      />
    </template>

    <GrowthAlertPanel
      :active-count="activeCount"
      :highest-risk="taskStore.highestRisk"
      :loading="taskStore.loading"
      @grow="growExpiredTasks"
    />

    <p v-if="taskStore.errorMessage" class="memo-error">{{ taskStore.errorMessage }}</p>
  </DashboardTemplate>
</template>

<style scoped>
.memo-link {
  display: inline-flex;
  min-height: 2.5rem;
  align-items: center;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background: #ffffff;
  color: #3b2942;
  font-weight: 900;
  padding: 0.62rem 0.9rem;
  text-decoration: none;
}

.memo-error {
  margin: 0;
  border: 1px solid #f1a8b7;
  border-radius: 8px;
  background: #fff0f4;
  color: #9b2951;
  padding: 0.85rem 1rem;
  font-weight: 800;
}
</style>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useTaskStore } from '../../app/store/taskStore'
import BaseBadge from '../components/atoms/BaseBadge.vue'
import DashboardTemplate from '../components/templates/DashboardTemplate.vue'
import DailyContainmentReport from '../components/organisms/DailyContainmentReport.vue'

const taskStore = useTaskStore()

const activeCount = computed(() => taskStore.activeTasks.length)
const completedCount = computed(() => taskStore.completedTasks.length)

onMounted(() => {
  void taskStore.loadTasks()
})
</script>

<template>
  <DashboardTemplate title="ダッシュボード">
    <template #header-action>
      <BaseBadge :tone="taskStore.highestRisk >= 80 ? 'danger' : 'good'">
        あふれ度 {{ Math.round(taskStore.highestRisk) }}%
      </BaseBadge>
    </template>

    <template #aside>
      <DailyContainmentReport
        :active-count="activeCount"
        :completed-count="completedCount"
        :highest-risk="taskStore.highestRisk"
      />
    </template>

    <section class="dashboard-nav">
      <div>
        <h2>Task画面</h2>
      </div>
      <RouterLink class="dashboard-action-link dashboard-action-link--primary" to="/tasks">Task画面へ</RouterLink>
    </section>

    <section class="dashboard-nav">
      <div>
        <h2>メモ画面</h2>
      </div>
      <RouterLink class="dashboard-action-link" to="/memo">メモ画面へ</RouterLink>
    </section>

    <p v-if="taskStore.errorMessage" class="dashboard-error">{{ taskStore.errorMessage }}</p>
  </DashboardTemplate>
</template>

<style scoped>
.dashboard-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 14px 34px rgb(216 77 123 / 8%);
  padding: 1rem;
}

.dashboard-nav h2 {
  margin: 0;
}

.dashboard-nav h2 {
  color: #3b2942;
  font-size: 1.2rem;
}

.dashboard-action-link {
  display: inline-flex;
  min-height: 2.5rem;
  align-items: center;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background: #ffffff;
  color: #3b2942;
  flex: 0 0 auto;
  font-weight: 900;
  padding: 0.62rem 0.9rem;
  text-decoration: none;
}

.dashboard-action-link--primary {
  border-color: #d84d7b;
  background: #d84d7b;
  color: #ffffff;
}

.dashboard-error {
  margin: 0;
  border: 1px solid #f1a8b7;
  border-radius: 8px;
  background: #fff0f4;
  color: #9b2951;
  padding: 0.85rem 1rem;
  font-weight: 800;
}

@media (max-width: 640px) {
  .dashboard-nav {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>

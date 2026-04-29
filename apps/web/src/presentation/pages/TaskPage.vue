<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useTaskStore } from '../../app/store/taskStore'
import BaseBadge from '../components/atoms/BaseBadge.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import TaskCakeField from '../components/organisms/TaskCakeField.vue'

const taskStore = useTaskStore()
const autoGrowthInterval = ref<number | null>(null)
const autoGrowthMessage = ref('10秒ごとに確認')
const isAutoGrowing = ref(false)

const visibleCakeTasks = computed(() => taskStore.cakeTasks.filter((cakeTask) => cakeTask.task.status === 'open'))

function clearAutoGrowthInterval(): void {
  if (autoGrowthInterval.value !== null) {
    window.clearInterval(autoGrowthInterval.value)
    autoGrowthInterval.value = null
  }
}

async function growReadyExpiredTasks(): Promise<void> {
  if (isAutoGrowing.value || taskStore.loading) {
    return
  }

  isAutoGrowing.value = true
  const beforeCount = taskStore.cakeTasks.length
  await taskStore.growReadyExpiredTasks()
  const grownCount = taskStore.cakeTasks.length - beforeCount
  autoGrowthMessage.value = grownCount > 0 ? `${grownCount}個増えました` : '期限切れ待ち'
  isAutoGrowing.value = false
}

onMounted(async () => {
  await taskStore.loadTasks()
  clearAutoGrowthInterval()
  autoGrowthInterval.value = window.setInterval(() => {
    void growReadyExpiredTasks()
  }, 10_000)
})

onBeforeUnmount(() => {
  clearAutoGrowthInterval()
})
</script>

<template>
  <main class="task-page">
    <header class="task-page__header">
      <div>
        <p>Cake Overflow</p>
        <h1>Task</h1>
      </div>
      <div class="task-page__actions">
        <BaseBadge :tone="taskStore.hasOverdueTasks ? 'danger' : 'good'">{{ autoGrowthMessage }}</BaseBadge>
        <RouterLink class="task-page__link" to="/memo">冷蔵メモ</RouterLink>
        <RouterLink class="task-page__link" to="/dashboard">ダッシュボード</RouterLink>
        <BaseButton variant="secondary" :disabled="taskStore.loading" @click="growReadyExpiredTasks">
          増やす
        </BaseButton>
      </div>
    </header>

    <p v-if="taskStore.errorMessage" class="task-page__error">{{ taskStore.errorMessage }}</p>
    <TaskCakeField :cake-tasks="visibleCakeTasks" @complete="taskStore.completeTask" />
  </main>
</template>

<style scoped>
.task-page {
  min-height: 100svh;
  background:
    linear-gradient(180deg, #fff7fb 0%, #f4fbff 46%, #fffdf3 100%);
  color: #3b2942;
  padding: 1rem;
}

.task-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0 auto 1rem;
  max-width: 1180px;
}

.task-page__header p,
.task-page__header h1 {
  margin: 0;
}

.task-page__header p {
  color: #d84d7b;
  font-weight: 900;
}

.task-page__header h1 {
  font-size: 2.6rem;
  line-height: 1;
}

.task-page__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.65rem;
}

.task-page__link {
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

.task-page__error {
  margin: 0 auto 1rem;
  max-width: 1180px;
  border: 1px solid #f1a8b7;
  border-radius: 8px;
  background: #fff0f4;
  color: #9b2951;
  padding: 0.85rem 1rem;
  font-weight: 800;
}

@media (max-width: 760px) {
  .task-page__header {
    align-items: stretch;
    flex-direction: column;
  }

  .task-page__actions {
    justify-content: flex-start;
  }
}
</style>

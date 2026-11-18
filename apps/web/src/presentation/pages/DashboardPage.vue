<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import type { CakeTaskDto } from 'shared'
import { useTaskStore } from '../../app/store/taskStore'
import { getTaskFamilyId, isOverdue, taskPriorityLabels } from '../../domain/task/model/task'
import BaseBadge from '../components/atoms/BaseBadge.vue'
import DashboardTemplate from '../components/templates/DashboardTemplate.vue'
import DailyContainmentReport from '../components/organisms/DailyContainmentReport.vue'

const taskStore = useTaskStore()

const activeCount = computed(() => taskStore.activeTasks.length)
const completedCount = computed(() => taskStore.completedTasks.length)
const dashboardTasks = computed(() => [...taskStore.activeTasks, ...taskStore.completedTasks])
const overdueCount = computed(() => {
  const now = new Date()
  return dashboardTasks.value.filter((cakeTask) => isOverdue(cakeTask.task, now)).length
})

onMounted(() => {
  void taskStore.loadTasks()
})

function formatDueAt(value: string): string {
  return new Intl.DateTimeFormat('ja-JP', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function getTaskTone(cakeTask: CakeTaskDto): 'neutral' | 'good' | 'warn' | 'danger' {
  if (cakeTask.task.status === 'completed') {
    return 'neutral'
  }

  return isOverdue(cakeTask.task, new Date()) ? 'danger' : 'good'
}

function getTaskStatusLabel(cakeTask: CakeTaskDto): string {
  if (cakeTask.task.status === 'completed') {
    return '完了'
  }

  return isOverdue(cakeTask.task, new Date()) ? '期限切れ' : '冷蔵中'
}

function getFamilyCakeCount(cakeTask: CakeTaskDto): number {
  const familyId = getTaskFamilyId(cakeTask.task)
  return taskStore.cakeTasks.filter((task) => getTaskFamilyId(task.task) === familyId)
    .reduce((sum, entry) => sum + (entry.cakeCount ?? 1), 0)
}

function isTaskOverdue(cakeTask: CakeTaskDto): boolean {
  return isOverdue(cakeTask.task, new Date())
}
</script>

<template>
  <DashboardTemplate title="ダッシュボード">
    <template #header-action>
      <BaseBadge :tone="taskStore.highestRisk >= 80 ? 'danger' : 'good'">
        あふれ度 {{ Math.round(taskStore.highestRisk) }}%
      </BaseBadge>
      <BaseBadge :tone="overdueCount > 0 ? 'danger' : 'good'">期限切れ {{ overdueCount }}件</BaseBadge>
    </template>

    <template #aside>
      <DailyContainmentReport
        :active-count="activeCount"
        :completed-count="completedCount"
        :highest-risk="taskStore.highestRisk"
      />
    </template>

    <section class="dashboard-nav-grid" aria-label="画面移動">
      <RouterLink class="dashboard-nav dashboard-nav--primary" to="/tasks">
        <span class="dashboard-nav__mark" aria-hidden="true" />
        <span>Task画面</span>
      </RouterLink>

      <RouterLink class="dashboard-nav" to="/memo">
        <span class="dashboard-nav__mark" aria-hidden="true" />
        <span>メモ画面</span>
      </RouterLink>
    </section>

    <section class="dashboard-task-list" aria-labelledby="dashboard-task-list-title">
      <div class="dashboard-task-list__header">
        <div>
          <p>登録タスク</p>
          <h2 id="dashboard-task-list-title">{{ dashboardTasks.length }}件</h2>
        </div>
        <RouterLink class="dashboard-action-link" to="/memo">追加する</RouterLink>
      </div>

      <ul v-if="dashboardTasks.length > 0" class="dashboard-task-list__items">
        <li
          v-for="cakeTask in dashboardTasks"
          :key="cakeTask.task.id"
          class="dashboard-task-row"
          :class="{ 'dashboard-task-row--overdue': isTaskOverdue(cakeTask) }"
        >
          <span class="dashboard-task-row__status" aria-hidden="true" />
          <div class="dashboard-task-row__main">
            <strong>{{ cakeTask.task.title }}</strong>
            <span>{{ formatDueAt(cakeTask.task.dueAt) }}</span>
          </div>
          <div class="dashboard-task-row__badges">
            <BaseBadge :tone="getTaskTone(cakeTask)">{{ getTaskStatusLabel(cakeTask) }}</BaseBadge>
            <BaseBadge tone="neutral">{{ taskPriorityLabels[cakeTask.task.priority] }}</BaseBadge>
            <BaseBadge v-if="getFamilyCakeCount(cakeTask) > 1" tone="warn">
              ケーキ {{ getFamilyCakeCount(cakeTask) }}個
            </BaseBadge>
          </div>
        </li>
      </ul>

      <p v-else class="dashboard-task-list__empty">登録タスクはありません</p>
    </section>

    <p v-if="taskStore.errorMessage" class="dashboard-error">{{ taskStore.errorMessage }}</p>
  </DashboardTemplate>
</template>

<style scoped>
.dashboard-nav-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.dashboard-nav {
  display: grid;
  min-height: 6.5rem;
  align-items: center;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.8rem;
  border: 1px solid #ffd6e3;
  border-radius: 8px;
  background:
    linear-gradient(135deg, #ffffff 0%, #fff5f9 100%);
  box-shadow: 0 16px 34px rgb(216 77 123 / 10%);
  color: #3b2942;
  font-size: 1.08rem;
  font-weight: 900;
  padding: 1rem;
  text-decoration: none;
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease,
    transform 160ms ease;
}

.dashboard-nav:hover {
  border-color: #f19abc;
  box-shadow: 0 20px 42px rgb(216 77 123 / 14%);
  transform: translateY(-2px);
}

.dashboard-nav--primary {
  background:
    linear-gradient(135deg, #fff7fb 0%, #eafbf5 100%);
}

.dashboard-nav__mark {
  width: 2.7rem;
  aspect-ratio: 1;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background:
    linear-gradient(180deg, #ffb7d2 0 45%, #ffe7a6 45% 66%, #8a5a68 66% 100%);
  box-shadow: inset 0 0 0 0.28rem rgb(255 255 255 / 42%);
}

.dashboard-task-list {
  display: grid;
  gap: 0.8rem;
  border: 1px solid #ffd6e3;
  border-radius: 8px;
  background:
    linear-gradient(180deg, #ffffff 0%, #fffafd 100%);
  box-shadow: 0 18px 42px rgb(216 77 123 / 10%);
  padding: 1rem;
}

.dashboard-task-list__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.dashboard-task-list__header p,
.dashboard-task-list__header h2,
.dashboard-task-list__empty {
  margin: 0;
}

.dashboard-task-list__header p {
  color: #d84d7b;
  font-size: 0.78rem;
  font-weight: 900;
}

.dashboard-task-list__header h2 {
  color: #3b2942;
  font-size: 1.55rem;
  line-height: 1.15;
}

.dashboard-task-list__items {
  display: grid;
  gap: 0.65rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.dashboard-task-row {
  display: grid;
  align-items: center;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.8rem;
  border: 1px solid #f8dce5;
  border-radius: 8px;
  background: #ffffff;
  padding: 0.8rem;
}

.dashboard-task-row--overdue {
  border-color: #ffc4d8;
  background: #fff7fa;
}

.dashboard-task-row__status {
  width: 0.78rem;
  aspect-ratio: 1;
  border-radius: 999px;
  background: #83d8bd;
  box-shadow: 0 0 0 0.28rem #e8faf3;
}

.dashboard-task-row--overdue .dashboard-task-row__status {
  background: #ff6f9a;
  box-shadow: 0 0 0 0.28rem #ffe1eb;
}

.dashboard-task-row__main {
  display: grid;
  min-width: 0;
  gap: 0.18rem;
}

.dashboard-task-row__main strong {
  overflow: hidden;
  color: #3b2942;
  font-size: 0.98rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dashboard-task-row__main span,
.dashboard-task-list__empty {
  color: #78677f;
  font-size: 0.88rem;
}

.dashboard-task-row__badges {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.35rem;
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

.dashboard-error {
  margin: 0;
  border: 1px solid #f1a8b7;
  border-radius: 8px;
  background: #fff0f4;
  color: #9b2951;
  padding: 0.85rem 1rem;
  font-weight: 800;
}

@media (max-width: 720px) {
  .dashboard-nav-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-nav {
    min-height: 5rem;
  }

  .dashboard-task-row {
    align-items: start;
    grid-template-columns: auto minmax(0, 1fr);
  }

  .dashboard-task-row__badges {
    grid-column: 1 / -1;
  }

  .dashboard-task-row__badges {
    justify-content: flex-start;
  }

  .dashboard-task-list__header {
    align-items: stretch;
    flex-direction: column;
  }
}

@media (max-width: 520px) {
  .dashboard-task-list,
  .dashboard-nav {
    padding: 0.8rem;
  }

  .dashboard-task-list__header .dashboard-action-link {
    justify-content: center;
    width: 100%;
  }

  .dashboard-task-row {
    gap: 0.65rem;
    padding: 0.72rem;
  }

  .dashboard-task-row__main strong {
    white-space: normal;
  }

  .dashboard-task-row__badges :deep(.base-badge) {
    max-width: 100%;
    white-space: normal;
  }
}
</style>

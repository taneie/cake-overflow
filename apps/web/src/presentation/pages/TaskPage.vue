<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Check } from '@lucide/vue'
import { useTaskStore } from '../../app/store/taskStore'
import { MAX_CAKE_COUNT, MAX_VISIBLE_CAKES } from '../../domain/growth/model/growthLimits'
import { TASK_STORAGE_KEY } from '../../infrastructure/repositories/InMemoryTaskRepository'
import BaseBadge from '../components/atoms/BaseBadge.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import AffiliateBanner from '../components/organisms/AffiliateBanner.vue'
import TaskCakeField from '../components/organisms/TaskCakeField.vue'

const taskStore = useTaskStore()
const autoGrowthInterval = ref<number | null>(null)
const autoGrowthMessage = ref('6時間ごとに増殖')
const isAutoGrowing = ref(false)
const completionMessage = ref('')
let completionTimer: ReturnType<typeof setTimeout> | undefined
const refreshIntervalMs = 1_000

const visibleCakeTasks = computed(() => taskStore.cakeTasks.filter((cakeTask) => cakeTask.task.status === 'open'))
const totalCakeCount = computed(() => visibleCakeTasks.value.reduce((sum, entry) => Math.min(MAX_CAKE_COUNT, sum + (entry.cakeCount ?? 1)), 0))
const formatCount = (value: number) => new Intl.NumberFormat('ja-JP').format(value)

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
  const beforeCount = totalCakeCount.value
  await taskStore.growReadyExpiredTasks()
  const grownCount = totalCakeCount.value - beforeCount
  autoGrowthMessage.value = grownCount > 0
    ? `${formatCount(grownCount)}個増えました`
    : taskStore.hasOverdueTasks ? '次の増殖待ち' : '期限切れ待ち'
  isAutoGrowing.value = false
}

function syncOnResume(): void {
  if (!document.hidden) void taskStore.loadTasks()
}

async function completeTask(taskId: string): Promise<void> {
  if (taskStore.loading) return
  const title = taskStore.cakeTasks.find((entry) => entry.task.id === taskId)?.task.title
  await taskStore.completeTask(taskId)
  if (!taskStore.errorMessage && title) {
    completionMessage.value = `「${title}」ごちそうさま！`
    clearTimeout(completionTimer)
    completionTimer = setTimeout(() => { completionMessage.value = '' }, 3200)
  }
}

function syncFromOtherTab(event: StorageEvent): void {
  if (event.key === TASK_STORAGE_KEY || event.key === null) syncOnResume()
}

onMounted(() => {
  void taskStore.loadTasks()
  clearAutoGrowthInterval()
  autoGrowthInterval.value = window.setInterval(() => {
    if (!document.hidden) void growReadyExpiredTasks()
  }, refreshIntervalMs)
  document.addEventListener('visibilitychange', syncOnResume)
  window.addEventListener('pageshow', syncOnResume)
  window.addEventListener('storage', syncFromOtherTab)
})

onBeforeUnmount(() => {
  clearTimeout(completionTimer)
  clearAutoGrowthInterval()
  document.removeEventListener('visibilitychange', syncOnResume)
  window.removeEventListener('pageshow', syncOnResume)
  window.removeEventListener('storage', syncFromOtherTab)
})
</script>

<template>
  <main class="task-page">
    <div class="task-page__arena">
      <header class="task-page__header">
        <div>
          <p><RouterLink to="/">Cake Overflow</RouterLink></p>
          <h1>Task</h1>
          <p class="task-page__count">
            ケーキ {{ formatCount(totalCakeCount) }}個
            <span v-if="totalCakeCount > MAX_VISIBLE_CAKES">（表示 {{ MAX_VISIBLE_CAKES }}個）</span>
          </p>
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
      <section v-if="visibleCakeTasks.length === 0" class="task-page__empty">
        <p>未完了タスクはありません</p>
      </section>
      <TaskCakeField :cake-tasks="visibleCakeTasks" @complete="completeTask" />
    </div>

    <div class="task-page__announcement" role="status" aria-live="polite">
      <Transition name="completion-toast">
        <p v-if="completionMessage" class="task-page__completion">
          <Check :size="20" aria-hidden="true" />
          <span>{{ completionMessage }}</span>
        </p>
      </Transition>
    </div>

    <div class="task-page__advertisement">
      <AffiliateBanner />
    </div>
  </main>
</template>

<style scoped>
.task-page {
  min-height: 100svh;
  min-width: 320px;
  background:
    linear-gradient(180deg, #fff7fb 0%, #f4fbff 46%, #fffdf3 100%);
  color: #3b2942;
}

.task-page__arena {
  display: flex;
  flex-direction: column;
  position: relative;
  isolation: isolate;
  min-height: 100svh;
  overflow: hidden;
  padding: 1rem;
}

.task-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0 auto 1rem;
  width: 100%;
  max-width: 1180px;
  position: relative;
  z-index: 1;
}

.task-page__header p,
.task-page__header h1 {
  margin: 0;
}

.task-page__header p {
  color: #d84d7b;
  font-weight: 900;
}

.task-page__header p a { text-decoration: none; }

.task-page__header .task-page__count {
  margin-top: 0.6rem;
  color: #78677f;
  font-size: 0.8rem;
  font-weight: 500;
  overflow-wrap: anywhere;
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
  min-width: 0;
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
  position: relative;
  font-weight: 800;
  z-index: 1;
}

.task-page__empty {
  display: grid;
  min-height: 14rem;
  flex: 1;
  place-items: center;
  position: relative;
  z-index: 1;
}

.task-page__empty p {
  margin: 0;
  border: 1px solid #d5f0e5;
  border-radius: 8px;
  background: rgb(255 255 255 / 82%);
  box-shadow: 0 18px 42px rgb(72 149 127 / 12%);
  color: #356a5a;
  font-weight: 900;
  padding: 1rem 1.2rem;
}

.task-page__advertisement {
  width: min(100%, 1152px);
  margin: 0 auto;
  padding: 2rem 1rem;
}

.task-page__announcement {
  position: fixed;
  z-index: 4;
  right: 1rem;
  top: 1rem;
  left: 1rem;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.task-page__completion {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  max-width: min(100%, 32rem);
  margin: 0;
  border: 1px solid #9fd7c0;
  border-radius: 8px;
  background: #effbf4;
  box-shadow: 0 8px 24px rgb(56 108 78 / 12%);
  color: #286446;
  padding: 0.85rem 1rem;
  font-size: 0.9rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.task-page__completion svg { flex-shrink: 0; }
.completion-toast-enter-active, .completion-toast-leave-active { transition: opacity 200ms, transform 200ms; }
.completion-toast-enter-from, .completion-toast-leave-to { opacity: 0; transform: translateY(12px); }

@media (prefers-reduced-motion: reduce) {
  .completion-toast-enter-active, .completion-toast-leave-active { transition: opacity 1ms; }
}

@media (max-width: 760px) {
  .task-page__arena {
    padding: 0.75rem;
  }

  .task-page__header {
    align-items: stretch;
    flex-direction: column;
    gap: 0.8rem;
  }

  .task-page__actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    justify-content: stretch;
  }

  .task-page__actions :deep(.base-badge),
  .task-page__actions :deep(.base-button),
  .task-page__link {
    justify-content: center;
    min-width: 0;
    width: 100%;
  }

  .task-page__header h1 {
    font-size: 2.15rem;
  }
}

@media (max-width: 420px) {
  .task-page__arena {
    padding: 0.55rem;
  }

  .task-page__actions {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .task-page__header h1 {
    font-size: 1.9rem;
  }
}
</style>

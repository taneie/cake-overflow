<script setup lang="ts">
import { computed, reactive } from 'vue'
import type { CreateTaskInput, TaskPriority } from 'shared'
import BaseButton from '../atoms/BaseButton.vue'

const emit = defineEmits<{
  submitTask: [input: CreateTaskInput]
}>()

const priorities: TaskPriority[] = ['low', 'medium', 'high', 'urgent']
const priorityLabels: Record<TaskPriority, string> = {
  low: 'ゆっくり',
  medium: 'ふつう',
  high: '急ぎ',
  urgent: '最優先',
}

const form = reactive({
  title: '',
  description: '',
  dueAt: new Date(Date.now() + 24 * 3_600_000).toISOString().slice(0, 16),
  priority: 'medium' as TaskPriority,
})

const canSubmit = computed(() => form.title.trim().length > 0 && form.dueAt.length > 0)

function submit(): void {
  if (!canSubmit.value) {
    return
  }

  emit('submitTask', {
    title: form.title,
    description: form.description || undefined,
    dueAt: new Date(form.dueAt).toISOString(),
    priority: form.priority,
    parentTaskId: null,
  })

  form.title = ''
  form.description = ''
  form.priority = 'medium'
}
</script>

<template>
  <form class="task-create-form" @submit.prevent="submit">
    <div class="task-create-form__header">
      <span>新規タスク</span>
      <h2>ケーキを冷蔵</h2>
    </div>

    <label>
      <span>タスク名</span>
      <input v-model="form.title" type="text" maxlength="120" placeholder="いちごクリームを仕上げる" />
    </label>

    <label>
      <span>メモ</span>
      <textarea v-model="form.description" maxlength="2000" rows="3" placeholder="膨らむ前にやることを書いておく" />
    </label>

    <div class="task-create-form__row">
      <label>
        <span>期限</span>
        <input v-model="form.dueAt" type="datetime-local" />
      </label>

      <label>
        <span>優先度</span>
        <select v-model="form.priority">
          <option v-for="priority in priorities" :key="priority" :value="priority">
            {{ priorityLabels[priority] }}
          </option>
        </select>
      </label>
    </div>

    <BaseButton type="submit" variant="primary" :disabled="!canSubmit">タスクを追加</BaseButton>
  </form>
</template>

<style scoped>
.task-create-form {
  display: grid;
  gap: 1rem;
  border: 1px solid #ffd6e3;
  border-radius: 8px;
  background:
    linear-gradient(180deg, #ffffff 0%, #fffafd 100%);
  padding: 1rem;
  box-shadow: 0 16px 36px rgb(216 77 123 / 10%);
}

.task-create-form__header {
  display: grid;
  gap: 0.2rem;
}

.task-create-form__header span {
  color: #d84d7b;
  font-size: 0.78rem;
  font-weight: 900;
}

.task-create-form__header h2 {
  margin: 0;
  color: #3b2942;
  font-size: 1.3rem;
  line-height: 1.18;
}

.task-create-form label {
  display: grid;
  min-width: 0;
  gap: 0.35rem;
  color: #6f6177;
  font-size: 0.86rem;
  font-weight: 800;
}

.task-create-form input,
.task-create-form select,
.task-create-form textarea {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  border: 1px solid #f7bfcc;
  border-radius: 8px;
  background: #fffafd;
  color: #3b2942;
  font: inherit;
  letter-spacing: 0;
  min-height: 2.85rem;
  padding: 0.72rem 0.8rem;
}

.task-create-form input[type='datetime-local'] {
  appearance: none;
}

.task-create-form input:focus,
.task-create-form select:focus,
.task-create-form textarea:focus {
  border-color: #d84d7b;
  outline: 3px solid #ffe1eb;
}

.task-create-form textarea {
  resize: vertical;
}

.task-create-form__row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

@media (max-width: 640px) {
  .task-create-form {
    gap: 0.85rem;
    padding: 0.85rem;
  }
}

@media (max-width: 420px) {
  .task-create-form input,
  .task-create-form select,
  .task-create-form textarea {
    font-size: 0.95rem;
    padding: 0.68rem 0.72rem;
  }
}
</style>

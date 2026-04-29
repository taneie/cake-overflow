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
  gap: 0.85rem;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background: #ffffff;
  padding: 1rem;
  box-shadow: 0 14px 34px rgb(216 77 123 / 8%);
}

.task-create-form label {
  display: grid;
  gap: 0.35rem;
  color: #6f6177;
  font-size: 0.86rem;
  font-weight: 800;
}

.task-create-form input,
.task-create-form select,
.task-create-form textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #f7bfcc;
  border-radius: 8px;
  background: #fffafd;
  color: #3b2942;
  font: inherit;
  letter-spacing: 0;
  padding: 0.72rem 0.8rem;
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
  grid-template-columns: minmax(0, 1fr) 10rem;
  gap: 0.75rem;
}

@media (max-width: 640px) {
  .task-create-form__row {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup lang="ts">
import type { Task } from '../../../domain/task/model/task'
import { describeDeadline } from '../../../domain/task/policies/deadlinePolicy'

const props = defineProps<{
  task: Task
}>()

const now = new Date()
const dueDate = new Intl.DateTimeFormat('ja-JP', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
}).format(new Date(props.task.dueAt))
</script>

<template>
  <div class="due-date-field">
    <span>{{ dueDate }}</span>
    <strong>{{ describeDeadline(props.task, now) }}</strong>
  </div>
</template>

<style scoped>
.due-date-field {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 0.35rem 0.65rem;
  color: #78677f;
  font-size: 0.86rem;
}

.due-date-field strong {
  color: #3b2942;
}
</style>

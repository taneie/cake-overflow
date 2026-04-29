<script setup lang="ts">
import type { CakeTaskDto } from 'shared'
import CakeTaskCard from './CakeTaskCard.vue'

defineProps<{
  cakeTasks: CakeTaskDto[]
}>()

const emit = defineEmits<{
  complete: [taskId: string]
}>()
</script>

<template>
  <section class="fridge-shelf">
    <CakeTaskCard
      v-for="cakeTask in cakeTasks"
      :key="cakeTask.task.id"
      :cake-task="cakeTask"
      @complete="emit('complete', $event)"
    />
  </section>
</template>

<style scoped>
.fridge-shelf {
  display: grid;
  gap: 1rem;
}
</style>

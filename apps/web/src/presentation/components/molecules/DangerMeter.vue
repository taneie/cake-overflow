<script setup lang="ts">
import BaseProgress from '../atoms/BaseProgress.vue'

defineProps<{
  value: number
}>()
</script>

<template>
  <div class="danger-meter">
    <div class="danger-meter__row">
      <span>あふれ度</span>
      <strong>{{ Math.round(value) }}%</strong>
    </div>
    <BaseProgress :value="value" />
  </div>
</template>

<style scoped>
.danger-meter {
  display: grid;
  gap: 0.45rem;
}

.danger-meter__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  color: #78677f;
  font-size: 0.83rem;
}

.danger-meter__row strong {
  color: #3b2942;
}
</style>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  value: number
}>()

const clampedValue = computed(() => Math.min(100, Math.max(0, props.value)))
</script>

<template>
  <div class="base-progress" aria-hidden="true">
    <div class="base-progress__bar" :style="{ width: `${clampedValue}%` }" />
  </div>
</template>

<style scoped>
.base-progress {
  width: 100%;
  height: 0.55rem;
  overflow: hidden;
  border-radius: 999px;
  background: #f5e8f0;
}

.base-progress__bar {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #82d8be, #ffe083, #ff7aa2);
}
</style>

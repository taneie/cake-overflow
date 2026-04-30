<script setup lang="ts">
import BaseButton from '../atoms/BaseButton.vue'

defineProps<{
  activeCount: number
  highestRisk: number
  loading: boolean
}>()

const emit = defineEmits<{
  grow: []
}>()
</script>

<template>
  <section class="growth-alert-panel">
    <div>
      <span class="growth-alert-panel__eyebrow">ケーキ監視</span>
      <h2>未完了タスク {{ activeCount }} 個</h2>
      <p>いちばん高いあふれ度は {{ Math.round(highestRisk) }}% です。</p>
    </div>
    <BaseButton variant="danger" :disabled="loading" @click="emit('grow')">期限切れを増殖</BaseButton>
  </section>
</template>

<style scoped>
.growth-alert-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background: #ffffff;
  padding: 1rem;
  box-shadow: 0 14px 34px rgb(216 77 123 / 10%);
}

.growth-alert-panel__eyebrow {
  display: block;
  margin-bottom: 0.25rem;
  color: #d84d7b;
  font-size: 0.78rem;
  font-weight: 900;
}

.growth-alert-panel h2,
.growth-alert-panel p {
  margin: 0;
}

.growth-alert-panel h2 {
  color: #3b2942;
  font-size: 1.35rem;
}

.growth-alert-panel p {
  color: #6f6177;
}

@media (max-width: 640px) {
  .growth-alert-panel {
    align-items: stretch;
    flex-direction: column;
    padding: 0.85rem;
  }

  .growth-alert-panel :deep(.base-button) {
    justify-content: center;
    width: 100%;
  }

  .growth-alert-panel h2 {
    font-size: 1.15rem;
  }
}
</style>

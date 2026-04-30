<script setup lang="ts">
defineProps<{
  completedCount: number
  activeCount: number
  highestRisk: number
}>()
</script>

<template>
  <section class="daily-report">
    <h2>今日の冷蔵メモ</h2>
    <div class="daily-report__grid">
      <div>
        <span>{{ activeCount }}</span>
        <p>未完了</p>
      </div>
      <div>
        <span>{{ completedCount }}</span>
        <p>完了</p>
      </div>
      <div>
        <span>{{ Math.round(highestRisk) }}%</span>
        <p>最大あふれ度</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.daily-report {
  display: grid;
  gap: 0.85rem;
  border: 1px solid #ffd0dd;
  border-radius: 8px;
  background: #ffffff;
  padding: 1rem;
  box-shadow: 0 14px 34px rgb(216 77 123 / 8%);
}

.daily-report h2 {
  margin: 0;
  color: #3b2942;
  font-size: 1rem;
}

.daily-report__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.65rem;
}

.daily-report__grid div {
  min-width: 0;
  border-radius: 8px;
  background: #fff6fa;
  padding: 0.85rem;
}

.daily-report__grid span {
  display: block;
  color: #d84d7b;
  font-size: 1.35rem;
  font-weight: 900;
}

.daily-report__grid p {
  margin: 0.2rem 0 0;
  color: #6f6177;
  font-size: 0.82rem;
}

@media (max-width: 520px) {
  .daily-report {
    padding: 0.85rem;
  }

  .daily-report__grid {
    grid-template-columns: 1fr;
  }

  .daily-report__grid div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.72rem 0.8rem;
  }

  .daily-report__grid p {
    margin: 0;
  }
}
</style>

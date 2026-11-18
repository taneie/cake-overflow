<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AffiliateBanner from '../organisms/AffiliateBanner.vue'

withDefaults(
  defineProps<{
    title?: string
  }>(),
  {
    title: '冷蔵メモ',
  },
)
</script>

<template>
  <main class="dashboard-template">
    <header class="dashboard-template__header">
      <div>
        <p><RouterLink to="/">Cake Overflow</RouterLink></p>
        <h1>{{ title }}</h1>
      </div>
      <div class="dashboard-template__actions">
        <slot name="header-action" />
      </div>
    </header>

    <div class="dashboard-template__layout">
      <aside class="dashboard-template__aside">
        <slot name="aside" />
      </aside>
      <div class="dashboard-template__content">
        <slot />
      </div>
    </div>

    <div class="dashboard-template__advertisement">
      <AffiliateBanner />
    </div>
  </main>
</template>

<style scoped>
.dashboard-template {
  min-height: 100svh;
  overflow-x: clip;
  background:
    linear-gradient(180deg, #fff7fb 0%, #f4fbff 46%, #fffdf3 100%);
  color: #3b2942;
}

.dashboard-template__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  width: min(1180px, calc(100% - 2rem));
  margin: 0 auto;
  padding: 2rem 0 1rem;
}

.dashboard-template__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
  min-width: 0;
}

.dashboard-template__header p,
.dashboard-template__header h1 {
  margin: 0;
}

.dashboard-template__header p {
  color: #d84d7b;
  font-weight: 900;
}

.dashboard-template__header p a { text-decoration: none; }

.dashboard-template__header h1 {
  color: #3b2942;
  font-size: 3rem;
  line-height: 1.05;
}

.dashboard-template__layout {
  display: grid;
  grid-template-columns: minmax(17rem, 22rem) minmax(0, 1fr);
  gap: 1rem;
  width: min(1180px, calc(100% - 2rem));
  margin: 0 auto;
  padding-bottom: 2rem;
}

.dashboard-template__aside,
.dashboard-template__content {
  display: grid;
  align-content: start;
  gap: 1rem;
  min-width: 0;
}

.dashboard-template__advertisement {
  width: min(1180px, calc(100% - 2rem));
  margin-inline: auto;
  padding-bottom: 2rem;
}

@media (max-width: 900px) {
  .dashboard-template__header h1 {
    font-size: 2.15rem;
  }

  .dashboard-template__header {
    align-items: stretch;
    flex-direction: column;
  }

  .dashboard-template__actions {
    justify-content: flex-start;
  }

  .dashboard-template__layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .dashboard-template__header,
  .dashboard-template__layout,
  .dashboard-template__advertisement {
    width: min(100% - 1rem, 1180px);
  }

  .dashboard-template__header {
    gap: 0.85rem;
    padding: 1rem 0 0.75rem;
  }

  .dashboard-template__header h1 {
    font-size: 1.9rem;
  }

  .dashboard-template__actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-template__actions :deep(.base-badge),
  .dashboard-template__actions :deep(a) {
    justify-content: center;
    min-width: 0;
    width: 100%;
  }

  .dashboard-template__layout {
    gap: 0.75rem;
    padding-bottom: 1rem;
  }
}

@media (max-width: 420px) {
  .dashboard-template__actions {
    grid-template-columns: 1fr;
  }
}
</style>

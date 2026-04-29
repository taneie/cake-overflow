<script setup lang="ts">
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
        <p>Cake Overflow</p>
        <h1>{{ title }}</h1>
      </div>
      <slot name="header-action" />
    </header>

    <div class="dashboard-template__layout">
      <aside class="dashboard-template__aside">
        <slot name="aside" />
      </aside>
      <div class="dashboard-template__content">
        <slot />
      </div>
    </div>
  </main>
</template>

<style scoped>
.dashboard-template {
  min-height: 100svh;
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

.dashboard-template__header :deep(a),
.dashboard-template__header :deep(.base-badge) {
  margin-left: 0.5rem;
}

.dashboard-template__header p,
.dashboard-template__header h1 {
  margin: 0;
}

.dashboard-template__header p {
  color: #d84d7b;
  font-weight: 900;
}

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

@media (max-width: 900px) {
  .dashboard-template__header h1 {
    font-size: 2.15rem;
  }

  .dashboard-template__header {
    align-items: stretch;
    flex-direction: column;
  }

  .dashboard-template__layout {
    grid-template-columns: 1fr;
  }
}
</style>

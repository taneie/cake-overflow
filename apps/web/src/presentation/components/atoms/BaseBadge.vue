<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'good' | 'warn' | 'danger'
  }>(),
  {
    tone: 'neutral',
  },
)
</script>

<template>
  <span class="base-badge" :class="`base-badge--${tone}`">
    <slot />
  </span>
</template>

<style scoped>
.base-badge {
  display: inline-flex;
  min-height: 1.75rem;
  align-items: center;
  border-radius: 999px;
  padding: 0.25rem 0.65rem;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0;
  white-space: nowrap;
}

.base-badge--neutral {
  background: #f0f8ff;
  color: #426177;
}

.base-badge--good {
  background: #e2faef;
  color: #20735a;
}

.base-badge--warn {
  background: #fff4c7;
  color: #7a5a17;
}

.base-badge--danger {
  background: #ffe1eb;
  color: #a12e58;
}
</style>

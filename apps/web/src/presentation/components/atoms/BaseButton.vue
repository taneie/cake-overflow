<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger'
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  {
    variant: 'secondary',
    type: 'button',
    disabled: false,
  },
)

const buttonClass = computed(() => ['base-button', `base-button--${props.variant}`])
</script>

<template>
  <button :type="props.type" :class="buttonClass" :disabled="props.disabled">
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  min-height: 2.5rem;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 0.65rem 0.95rem;
  font: inherit;
  font-weight: 700;
  letter-spacing: 0;
  text-align: center;
  cursor: pointer;
  transition:
    transform 150ms ease,
    border-color 150ms ease,
    background 150ms ease;
}

.base-button:hover:not(:disabled) {
  transform: translateY(-1px);
}

.base-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.base-button--primary {
  background: #d84d7b;
  color: #ffffff;
  box-shadow: 0 8px 18px rgb(216 77 123 / 20%);
}

.base-button--secondary {
  background: #ffffff;
  border-color: #ffd0dd;
  color: #3b2942;
}

.base-button--danger {
  background: #7f5bd6;
  color: #ffffff;
  box-shadow: 0 8px 18px rgb(127 91 214 / 20%);
}
</style>

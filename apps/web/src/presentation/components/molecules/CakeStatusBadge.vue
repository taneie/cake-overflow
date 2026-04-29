<script setup lang="ts">
import type { GrowthStage, TaskStatus } from 'shared'
import BaseBadge from '../atoms/BaseBadge.vue'

const props = defineProps<{
  status: TaskStatus
  growthStage: GrowthStage
}>()

function getTone(): 'neutral' | 'good' | 'warn' | 'danger' {
  if (props.status === 'completed') {
    return 'good'
  }

  if (props.growthStage === 'overflow' || props.growthStage === 'splitting') {
    return 'danger'
  }

  if (props.growthStage === 'rising' || props.growthStage === 'warming') {
    return 'warn'
  }

  return 'neutral'
}

function getLabel(): string {
  if (props.status === 'completed') {
    return '封じ込め済み'
  }

  return {
    dormant: 'すやすや',
    warming: 'ふくらみ中',
    rising: '増殖注意',
    splitting: '分裂寸前',
    overflow: 'あふれ中',
  }[props.growthStage]
}
</script>

<template>
  <BaseBadge :tone="getTone()">
    {{ getLabel() }}
  </BaseBadge>
</template>

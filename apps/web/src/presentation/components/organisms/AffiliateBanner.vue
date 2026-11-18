<script setup lang="ts">
import { ref } from 'vue'
import { affiliateBanner } from '../../../app/config/affiliateBanner'

const imageFailed = ref(false)
</script>

<template>
  <aside class="affiliate-banner" aria-label="広告">
    <div class="affiliate-banner__label"><span>広告・PR</span></div>

    <a
      v-if="affiliateBanner && !imageFailed"
      class="affiliate-banner__link"
      :href="affiliateBanner.href"
      target="_blank"
      rel="sponsored noopener noreferrer"
      :aria-label="`${affiliateBanner.alt}（広告・新しいタブで開く）`"
    >
      <img
        class="affiliate-banner__image"
        :src="affiliateBanner.imageSrc"
        :alt="affiliateBanner.alt"
        width="728"
        height="90"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      />
    </a>

    <div v-else class="affiliate-banner__placeholder">
      <span>広告掲載スペース</span>
    </div>
  </aside>
</template>

<style scoped>
.affiliate-banner {
  width: min(100%, 728px);
  min-width: 0;
  margin-inline: auto;
  color: #78677f;
}

.affiliate-banner__label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0;
}

.affiliate-banner__label::after {
  height: 1px;
  flex: 1;
  background: #eedee5;
  content: '';
}

.affiliate-banner__link,
.affiliate-banner__placeholder {
  display: grid;
  height: 100px;
  place-items: center;
  border-radius: 8px;
  background: #ffffff;
}

.affiliate-banner__link {
  overflow: hidden;
  border: 1px solid #eedee5;
}

.affiliate-banner__link:focus-visible {
  outline: 3px solid #d84d7b;
  outline-offset: 3px;
}

.affiliate-banner__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.affiliate-banner__placeholder {
  border: 1px dashed #e4c8d3;
  background: #fffafd;
  font-size: 0.8rem;
  letter-spacing: 0;
}
</style>

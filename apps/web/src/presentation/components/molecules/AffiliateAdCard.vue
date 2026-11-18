<script setup lang="ts">
import { ref } from 'vue'
import { ExternalLink } from '@lucide/vue'
import type { AffiliateAd } from '../../../app/config/affiliateBanner'

defineProps<{ ad: AffiliateAd }>()
const imageFailed = ref(false)
</script>

<template>
  <figure
    class="affiliate-ad"
    :class="{ 'affiliate-ad--wide': ad.width / ad.height > 4 }"
    :data-ad-id="ad.id"
    :style="{ '--ad-width': `${ad.width}px`, '--ad-ratio': `${ad.width} / ${ad.height}` }"
  >
    <a
      class="affiliate-ad__link"
      :href="ad.href"
      target="_blank"
      rel="nofollow sponsored noopener"
      :aria-label="`${ad.title}の商品を見る（広告・新しいタブで開く）`"
    >
      <img
        v-if="!imageFailed"
        class="affiliate-ad__image"
        :src="ad.imageSrc"
        :alt="`${ad.title}の広告`"
        :width="ad.width"
        :height="ad.height"
        border="0"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      />
      <span v-else class="affiliate-ad__fallback">{{ ad.title }}の商品を見る <ExternalLink :size="16" aria-hidden="true" /></span>
    </a>
    <img class="affiliate-ad__tracking" :src="ad.trackingSrc" width="1" height="1" border="0" alt="" aria-hidden="true" loading="lazy" />
    <figcaption class="affiliate-ad__caption">
      <strong>{{ ad.title }}</strong>
      <span>{{ ad.description }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.affiliate-ad {
  position: relative;
  min-width: 0;
  margin: 0;
}

.affiliate-ad__link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1;
  border: 1px solid #f0dce5;
  border-radius: 8px;
  background: #ffffff;
  text-decoration: none;
}

.affiliate-ad--wide {
  width: min(100%, 468px);
  margin-inline: auto;
}

.affiliate-ad--wide .affiliate-ad__link { aspect-ratio: var(--ad-ratio); }

.affiliate-ad__image {
  display: block;
  width: 100%;
  max-width: var(--ad-width);
  max-height: 100%;
  height: auto;
  object-fit: contain;
}

.affiliate-ad__link:focus-visible { outline: 3px solid #bb3966; outline-offset: 4px; }
.affiliate-ad__link:hover { border-color: #cf8aa2; }

.affiliate-ad__tracking {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 1px;
  height: 1px;
  pointer-events: none;
}

.affiliate-ad__caption {
  display: grid;
  gap: 0.25rem;
  margin-top: 0.75rem;
  text-align: center;
  overflow-wrap: anywhere;
}

.affiliate-ad__caption strong { color: #775269; font-size: 0.85rem; }
.affiliate-ad__caption span { color: #78677f; font-size: 0.75rem; line-height: 1.7; }
.affiliate-ad--wide .affiliate-ad__caption { display: none; }
.affiliate-ad__fallback { display: flex; align-items: center; gap: 0.5rem; padding: 1rem; color: #a93760; font-size: 0.85rem; }
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { Gift, Sparkles } from '@lucide/vue'
import { affiliateBanners } from '../../../app/config/affiliateBanner'
import AffiliateAdCard from '../molecules/AffiliateAdCard.vue'

const props = withDefaults(defineProps<{ headline?: string }>(), {
  headline: 'がんばっているあなたに、ご褒美はいかが？',
})
const headlineParts = computed(() => props.headline.split('、'))
const wideBanners = affiliateBanners.filter((ad) => ad.width / ad.height > 4)
const galleryBanners = affiliateBanners.filter((ad) => ad.width / ad.height <= 4)
</script>

<template>
  <aside class="affiliate-banner" aria-label="ご褒美のおすすめ（広告）">
    <div class="affiliate-banner__inner">
      <div class="affiliate-banner__heading">
        <p class="affiliate-banner__eyebrow"><Gift :size="17" aria-hidden="true" /> A LITTLE REWARD <span>広告・PR</span></p>
        <h2>
          <Sparkles class="affiliate-banner__sparkle" :size="22" aria-hidden="true" />
          <span class="affiliate-banner__headline"><span v-for="(part, index) in headlineParts" :key="index">{{ part }}{{ index < headlineParts.length - 1 ? '、' : '' }}</span></span>
        </h2>
        <p class="affiliate-banner__description">おいしいおやつも、好きなものも。<br />今日の「できた！」を、ちょっと特別に。</p>
      </div>

      <div v-for="ad in wideBanners" :key="ad.id" class="affiliate-banner__wide">
        <AffiliateAdCard :ad="ad" />
      </div>

      <ul class="affiliate-banner__gallery" aria-label="ご褒美を選ぶ">
        <li v-for="ad in galleryBanners" :key="ad.id"><AffiliateAdCard :ad="ad" /></li>
      </ul>
    </div>
  </aside>
</template>

<style scoped>
.affiliate-banner {
  min-width: 0;
  width: 100%;
  border-block: 1px dashed #e8c4d4;
  background: #fff4f8;
  color: #775269;
}

.affiliate-banner__inner {
  width: min(100%, 1040px);
  margin-inline: auto;
  padding: 2rem 1.25rem;
}

.affiliate-banner__heading { margin-bottom: 1.5rem; text-align: center; }

.affiliate-banner__eyebrow {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0 0 0.8rem;
  color: #a94d74;
  font-size: 0.7rem;
  font-weight: 800;
}

.affiliate-banner__eyebrow span {
  border-left: 1px solid #e3b9cb;
  color: #78677f;
  padding-left: 0.65rem;
  font-weight: 500;
}

.affiliate-banner h2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  max-width: 37rem;
  margin: 0 auto;
  color: #b33e6b;
  font-family: 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif;
  font-size: 1.45rem;
  font-weight: 800;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.affiliate-banner__sparkle { flex-shrink: 0; color: #b48737; }
.affiliate-banner__headline { min-width: 0; }
.affiliate-banner__headline > span { display: inline-block; }
.affiliate-banner__description { margin: 0.6rem 0 0; color: #78677f; font-size: 0.82rem; line-height: 1.8; }
.affiliate-banner__wide { margin: 0 auto 1.5rem; }

.affiliate-banner__gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.affiliate-banner__gallery li { min-width: 0; }

@media (max-width: 700px) {
  .affiliate-banner__inner { padding: 1.5rem 1rem; }
  .affiliate-banner h2 { gap: 0.5rem; max-width: 24rem; font-size: 1.15rem; }
  .affiliate-banner__gallery {
    display: flex;
    gap: 1rem;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    padding: 0.25rem 0.25rem 0.8rem;
    scrollbar-width: thin;
    scrollbar-color: #ddb0c3 #fff4f8;
  }
  .affiliate-banner__gallery li { flex: 0 0 min(80%, 280px); scroll-snap-align: start; }
}
</style>

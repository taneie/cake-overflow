<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, CakeSlice, Check, Clock3, Play, Ticket } from '@lucide/vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import { RouterLink } from 'vue-router'
import AffiliateBanner from '../components/organisms/AffiliateBanner.vue'
import CakePlayground from '../components/organisms/CakePlayground.vue'

const paused = ref(false)
const reducedMotion = usePreferredReducedMotion()

function moveScene(event: PointerEvent): void {
  if (paused.value || reducedMotion.value === 'reduce' || event.pointerType !== 'mouse') return
  const hero = event.currentTarget as HTMLElement
  const bounds = hero.getBoundingClientRect()
  hero.style.setProperty('--scene-x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 12}px`)
  hero.style.setProperty('--scene-y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * 10}px`)
}

function resetScene(event: PointerEvent): void {
  const hero = event.currentTarget as HTMLElement
  hero.style.setProperty('--scene-x', '0px')
  hero.style.setProperty('--scene-y', '0px')
}
</script>

<template>
  <div class="home-page" :class="{ 'home-page--paused': paused }">
    <header class="home-header">
      <RouterLink class="home-brand" to="/" aria-label="Cake Overflow トップページ">
        <CakeSlice :size="24" aria-hidden="true" />
        <span>Cake Overflow</span>
      </RouterLink>
      <nav aria-label="メインナビゲーション">
        <a href="#how-to">使い方</a>
        <RouterLink to="/tasks">タスクを開く <ArrowRight :size="16" aria-hidden="true" /></RouterLink>
      </nav>
    </header>

    <main>
      <section class="home-hero" aria-labelledby="home-title" @pointermove="moveScene" @pointerleave="resetScene">
        <img class="home-hero__image" :src="'/media/cake-field.webp'" alt="画面に広がるタスクのケーキ" width="1280" height="800" fetchpriority="high" />
        <div class="home-hero__content">
          <p class="home-eyebrow"><Ticket :size="16" aria-hidden="true" /> ちょっと不思議な、ケーキのToDo。</p>
          <h1 id="home-title" aria-label="Cake Overflow">
            <span v-for="(word, wordIndex) in ['Cake', 'Overflow']" :key="word" class="home-hero__word">
              <span v-for="(letter, index) in word" :key="index" class="home-hero__letter" :style="{ '--letter-delay': `${(wordIndex * 4 + index) * 40}ms` }">{{ letter }}</span>
              {{ ' ' }}
            </span>
          </h1>
          <p class="home-hero__tagline">やることを、ケーキに。</p>
          <p class="home-hero__description">放っておくと、どんどん増える。<br />ひとつ終わらせて、今日をちょっと軽くしよう。</p>
          <div class="home-hero__actions">
            <RouterLink class="home-start" to="/tasks">Get Start <span class="home-start__stub"><ArrowRight :size="20" aria-hidden="true" /></span></RouterLink>
            <a class="home-video-link" href="#demo"><Play :size="16" aria-hidden="true" /> 操作動画を見る</a>
          </div>
          <p class="home-hero__note">登録不要 / ブラウザですぐにスタート</p>
        </div>
        <CakePlayground v-model:paused="paused" />
      </section>

      <div class="home-parade" aria-hidden="true">
        <div class="home-parade__track">
          <div v-for="copy in 2" :key="copy" class="home-parade__group">
            <span>CAKE OVERFLOW</span><CakeSlice :size="18" /><span>つくる。ふえる。たべる。</span><CakeSlice :size="18" /><span>A LITTLE TASK, A LITTLE TREAT</span><CakeSlice :size="18" />
          </div>
        </div>
      </div>

      <section id="how-to" class="home-how-to" aria-labelledby="how-to-title">
        <div class="home-section-heading">
          <p class="home-eyebrow">HOW TO</p>
          <h2 id="how-to-title">作って、見守って、ひとくち。</h2>
        </div>
        <ol class="home-steps">
          <li>
            <span class="home-step-number">01</span>
            <CakeSlice :size="28" aria-hidden="true" />
            <h3>タスクをケーキに</h3>
            <p>「冷蔵メモ」でタスク名と期限を設定。Task画面に、あなたのケーキが現れます。</p>
          </li>
          <li>
            <span class="home-step-number">02</span>
            <Clock3 :size="28" aria-hidden="true" />
            <h3>期限が過ぎると増殖</h3>
            <p>期限まではそのまま。期限を過ぎると、6時間ごとにケーキが倍になっていきます。</p>
          </li>
          <li>
            <span class="home-step-number">03</span>
            <Check :size="28" aria-hidden="true" />
            <h3>押して、まとめて完了</h3>
            <p>やり終えたらケーキを押すだけ。同じタスクのケーキが全部片づきます。</p>
          </li>
        </ol>
      </section>

      <div class="home-ad home-ad--middle"><AffiliateBanner /></div>

      <section id="demo" class="home-demo" aria-labelledby="demo-title">
        <div class="home-section-heading">
          <p class="home-eyebrow">A LITTLE PREVIEW</p>
          <h2 id="demo-title">ケーキが増える、その前に。</h2>
          <p>タスクの作成から増殖、完了まで。待ち時間を早送りした操作動画です。</p>
        </div>
        <video class="home-demo__video" controls playsinline preload="none" :poster="'/media/demo-poster.webp'" aria-label="Cake Overflow の操作デモ">
          <source :src="'/media/cake-overflow-demo.webm'" type="video/webm" />
          <track kind="captions" :src="'/media/cake-overflow-demo.ja.vtt'" srclang="ja" label="日本語" default />
          <a href="/media/cake-overflow-demo.webm">操作動画を開く</a>
        </video>
        <p class="home-demo__transcript">冷蔵メモでタスクを追加 → Task画面へ → 期限超過後にケーキが増殖 → ケーキを押して完了。</p>
      </section>

      <section class="home-closing" aria-labelledby="closing-title">
        <h2 id="closing-title">今日のひとつを、はじめよう。</h2>
        <p>タスクはこのブラウザに保存されます。別の端末とは同期されません。</p>
        <RouterLink class="home-start" to="/tasks">Get Start <ArrowRight :size="20" aria-hidden="true" /></RouterLink>
      </section>

      <div class="home-ad"><AffiliateBanner headline="今日の「できた！」に、とっておきのご褒美を。" /></div>
    </main>

    <footer class="home-footer">
      <span>Cake Overflow</span>
      <p>SCP-871 に着想を得た、ちいさなタスク管理アプリ。</p>
      <RouterLink to="/dashboard">ダッシュボード <ArrowRight :size="14" aria-hidden="true" /></RouterLink>
    </footer>
  </div>
</template>

<style scoped>
.home-page { color: #3b2942; background: #fffafd; }
.home-header, .home-footer { display: flex; align-items: center; justify-content: space-between; gap: 1rem; width: min(1120px, calc(100% - 3rem)); margin-inline: auto; padding-block: 1.25rem; }
.home-brand, .home-header nav, .home-header nav a, .home-footer a { display: inline-flex; align-items: center; gap: 0.6rem; }
.home-brand { color: #bb3966; font-weight: 800; text-decoration: none; }
.home-header nav { gap: 1.5rem; font-size: 0.9rem; }
.home-header a, .home-footer a { text-decoration: none; }
.home-hero { position: relative; display: grid; align-items: center; min-height: min(680px, calc(100svh - 160px)); overflow: hidden; padding: 4.5rem 1.5rem 6rem; background: #fff4f8; isolation: isolate; }
.home-hero__image { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; opacity: 0.045; }
.home-hero::before { position: absolute; inset: 0; z-index: -1; background: rgb(255 250 253 / 35%); content: ''; }
.home-hero__content { position: relative; z-index: 2; width: min(42rem, 100%); margin-inline: auto; text-align: center; }
.home-eyebrow { margin: 0 0 0.75rem; color: #a93760; font-size: 0.8rem; font-weight: 800; }
.home-hero h1 { margin: 0; font-size: 4rem; line-height: 1.1; overflow-wrap: anywhere; }
.home-hero .home-eyebrow { display: flex; align-items: center; justify-content: center; gap: 0.45rem; }
.home-hero__word { display: inline-block; white-space: nowrap; }
.home-hero__word + .home-hero__word { margin-left: 0.2em; }
.home-hero__letter { display: inline-block; animation: letter-arrive 650ms cubic-bezier(0.2, 1.35, 0.4, 1) both; animation-delay: var(--letter-delay); }
.home-hero__letter:hover { animation: letter-wave 480ms ease-in-out; }
.home-hero__tagline { margin: 1.5rem 0 0; font-size: 1.65rem; font-weight: 700; }
.home-hero__description { margin: 1rem 0 1.75rem; color: #62566a; line-height: 1.9; }
.home-hero__actions { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 1.5rem; }
.home-start { display: inline-flex; min-height: 48px; justify-content: center; align-items: center; gap: 1.5rem; border: 1px solid #bb3966; border-radius: 8px; background: #bb3966; color: white; padding: 0.8rem 1.35rem; font-weight: 800; text-decoration: none; transition: background 150ms ease, transform 200ms ease, box-shadow 200ms ease; }
.home-start:hover { background: #982b51; transform: translateY(-3px) rotate(-1deg); box-shadow: 0 10px 0 #f2c1d3; }
.home-start__stub { display: grid; height: 30px; place-items: center; border-left: 1px dashed rgb(255 255 255 / 60%); padding-left: 1rem; }
.home-video-link { display: inline-flex; align-items: center; gap: 0.5rem; text-decoration: none; }
.home-hero__note { margin: 1rem 0 0; color: #78677f; font-size: 0.8rem; }
.home-hero__tagline, .home-hero__description, .home-hero__actions, .home-hero__note { animation: home-arrive 650ms ease-out both; animation-delay: 240ms; }
.home-hero__actions { animation-delay: 360ms; }
.home-hero__note { animation-delay: 440ms; }

.home-parade { overflow: hidden; border-block: 1px solid #c7e5d7; background: #e1f4e9; color: #426f5a; }
.home-parade__track { display: flex; width: max-content; animation: sweet-parade 32s linear infinite; }
.home-parade__group { display: flex; min-width: max(100vw, 60rem); align-items: center; justify-content: space-around; gap: 2rem; padding: 0.85rem 1.5rem; font-size: 0.75rem; font-weight: 700; }
.home-parade svg { flex-shrink: 0; color: #bb3966; }
.home-how-to, .home-demo, .home-closing { padding: 3.5rem max(1.5rem, calc((100% - 1120px) / 2)); scroll-margin-top: 1rem; }
.home-section-heading h2, .home-closing h2 { margin: 0; font-size: 1.8rem; line-height: 1.5; overflow-wrap: anywhere; }
.home-section-heading > p:last-child { color: #62566a; line-height: 1.8; }
.home-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem; margin: 2rem 0 0; padding: 0; list-style: none; }
.home-steps li { position: relative; min-width: 0; border-top: 2px solid #efd2dd; padding-top: 1.5rem; }
.home-steps li:nth-child(2) { border-color: #a8d9c9; }
.home-steps li:nth-child(3) { border-color: #e6ce83; }
.home-steps svg { color: #bb3966; }
.home-steps svg, .home-brand svg { transition: transform 250ms ease; }
.home-steps li:hover svg { transform: translateY(-5px) rotate(-12deg); }
.home-brand:hover svg { transform: rotate(12deg); }
.home-step-number { float: right; color: #8b7681; font-size: 0.85rem; }
.home-steps h3 { margin: 1rem 0 0.6rem; font-size: 1.1rem; }
.home-steps p { margin: 0; color: #62566a; line-height: 1.9; }
.home-demo { background: #edf9f5; }
.home-demo__video { display: block; width: 100%; aspect-ratio: 8 / 5; margin-top: 2rem; border: 1px solid #c9e6db; border-radius: 8px; background: #fff7fb; }
.home-demo__transcript { color: #52665c; font-size: 0.85rem; line-height: 1.8; }
.home-closing { text-align: center; }
.home-closing p { margin: 1rem 0 1.5rem; color: #62566a; line-height: 1.8; }
.home-ad { padding: 0 0 2rem; }
.home-ad--middle { padding-bottom: 0; }
.home-footer { border-top: 1px solid #eadce3; color: #78677f; font-size: 0.8rem; }
.home-footer p { margin: 0; }
.home-page a:focus-visible { outline: 3px solid #bb3966; outline-offset: 4px; }
.home-page--paused .home-parade__track { animation-play-state: paused; }
.home-page--paused .home-hero__letter { animation: none; }

@keyframes letter-arrive {
  from { opacity: 0; transform: translateY(25px) rotate(8deg) scale(0.85); }
  to { opacity: 1; transform: translateY(0) rotate(0) scale(1); }
}
@keyframes letter-wave {
  40% { transform: translateY(-10px) rotate(-8deg); color: #bb3966; }
}
@keyframes home-arrive {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes sweet-parade {
  to { transform: translateX(-50%); }
}
@media (max-width: 760px) {
  .home-header, .home-footer { width: calc(100% - 2rem); }
  .home-hero h1 { font-size: 3rem; }
  .home-steps { gap: 1.25rem; }
  .home-footer { align-items: flex-start; flex-direction: column; }
}
@media (max-width: 520px) {
  .home-header { flex-wrap: wrap; padding-block: 1rem; }
  .home-header nav { justify-content: space-between; width: 100%; gap: 1rem; }
  .home-hero { display: flex; flex-direction: column; min-height: 0; padding: 2rem 1rem 0; }
  .home-hero h1 { font-size: 2.6rem; }
  .home-hero__tagline { font-size: 1.3rem; }
  .home-hero__actions { gap: 1rem; }
  .home-how-to, .home-demo, .home-closing { padding: 2.5rem 1rem; }
  .home-section-heading h2, .home-closing h2 { font-size: 1.4rem; }
  .home-steps { grid-template-columns: 1fr; gap: 1.5rem; }
}

@media (max-width: 360px) {
  .home-hero h1 { font-size: 2.3rem; }
}

@media (prefers-reduced-motion: reduce) {
  .home-hero__letter, .home-hero__letter:hover, .home-hero__tagline, .home-hero__description,
  .home-hero__actions, .home-hero__note, .home-parade__track { animation: none; }
  .home-start, .home-steps svg, .home-brand svg { transition: none; }
  .home-start:hover, .home-steps li:hover svg, .home-brand:hover svg { transform: none; }
}
</style>

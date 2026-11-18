import { chromium, expect } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'

const baseURL = process.env.DEMO_BASE_URL ?? 'http://127.0.0.1:5175'
const media = new URL('../public/media/', import.meta.url)
await mkdir(media, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH })
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 }, timezoneId: 'Asia/Tokyo',
  recordVideo: { dir: '/private/tmp/cake-overflow-demo', size: { width: 1280, height: 800 } },
})
const started = Date.now()
const captions = []
const page = await context.newPage()
await page.clock.install({ time: new Date('2026-11-18T12:00:00Z') })
await context.addInitScript(() => {
  if (!sessionStorage.getItem('demo-started')) {
    localStorage.setItem('cake-overflow.tasks.v8', JSON.stringify({ version: 8, tasks: [] }))
    sessionStorage.setItem('demo-started', '1')
  }
  let seed = 17
  Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
})
function caption(text) {
  captions.push({ start: (Date.now() - started) / 1000, text })
}
try {
  await page.goto(`${baseURL}/memo`)
  caption('1. 冷蔵メモで、タスク名と期限を設定します。')
  await page.getByRole('textbox', { name: 'タスク名' }).pressSequentially('企画書を仕上げる', { delay: 100 })
  await page.getByLabel('期限', { exact: true }).fill('2026-11-18T21:00')
  await page.screenshot({ path: new URL('demo-poster.webp', media).pathname, type: 'webp' })
  await pause(1800)
  await page.getByRole('button', { name: 'タスクを追加' }).click()
  caption('2. Task画面に、タスクのケーキが現れます。')
  await page.getByRole('link', { name: 'Task画面', exact: true }).click()
  await expect(page.locator('.dynamic-cake')).toHaveCount(1)
  await pause(1800)
  caption('3. 期限を過ぎると、6時間ごとに倍に増えます。（待ち時間は早送り）')
  for (let cycle = 1; cycle <= 4; cycle++) {
    await page.clock.fastForward(6 * 60 * 60 * 1_000)
    await expect(page.locator('.dynamic-cake')).toHaveCount(2 ** cycle)
    await pause(1400)
  }
  await page.screenshot({ path: new URL('cake-field.webp', media).pathname, type: 'webp' })
  caption('4. 終わったらケーキを押すだけ。同じタスクをまとめて完了。')
  await page.locator('.dynamic-cake').last().click({ force: true })
  await expect(page.locator('.dynamic-cake')).toHaveCount(0)
  await pause(1800)
  caption('ひとつ片づけて、またひとつ。Cake Overflow')
  await pause(1500)
  const ended = (Date.now() - started) / 1000
  await context.close()
  await page.video().saveAs(new URL('cake-overflow-demo.webm', media).pathname)
  const timestamp = (seconds) => new Date(seconds * 1000).toISOString().slice(11, 23)
  const cues = captions.map((cue, index) => `${timestamp(cue.start)} --> ${timestamp(captions[index + 1]?.start ?? ended)}\n${cue.text}`).join('\n\n')
  await writeFile(new URL('cake-overflow-demo.ja.vtt', media), `WEBVTT\n\n${cues}\n`)
  console.log('Saved demo video, captions and posters to apps/web/public/media')
} finally {
  await browser.close()
}

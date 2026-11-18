import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-18T00:00:00Z') })
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('initialized')) {
      localStorage.setItem('cake-overflow.tasks.v8', JSON.stringify({ version: 8, tasks: [] }))
      sessionStorage.setItem('initialized', '1')
    }
  })
})

test('completion persists immediately while the family leaves with crumbs', async ({ page }) => {
  await page.goto('/memo')
  for (const [title, deadline] of [['アニメーションの確認', '2026-11-18T09:01'], ['残すタスク', '2026-11-19T09:00']]) {
    await page.getByRole('textbox', { name: 'タスク名' }).fill(title!)
    await page.getByLabel('期限', { exact: true }).fill(deadline!)
    await page.getByRole('button', { name: 'タスクを追加' }).click()
  }
  await page.clock.setSystemTime(new Date('2026-11-18T00:04:00Z'))
  await page.goto('/tasks')
  await expect(page.locator('.dynamic-cake')).toHaveCount(9)
  await page.getByRole('button', { name: 'アニメーションの確認を完了' }).first().dispatchEvent('click')
  await expect(page.locator('.cake-bite-leave-active')).toHaveCount(8)
  expect(await page.locator('.cake-crumb').count()).toBe(48)
  expect(await page.locator('.cake-bite-leave-active .dynamic-cake').first().evaluate((element) => element.getAnimations().some((animation) => (animation as CSSAnimation).animationName.includes('cake-finish')))).toBe(true)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cake-overflow.tasks.v8')!).tasks.find((entry: { task: { title: string } }) => entry.task.title === 'アニメーションの確認').task.status)).toBe('completed')
  await expect(page.getByRole('status')).toContainText('ごちそうさま！')
  await expect(page.locator('.cake-bite-leave-active')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '残すタスクを完了' })).toBeVisible()
  await page.reload()
  await expect(page.locator('.dynamic-cake')).toHaveCount(1)
})

test('reduced motion removes cakes without crumbs or prolonged animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/memo')
  await page.getByRole('textbox', { name: 'タスク名' }).fill('静かな完了')
  await page.getByRole('button', { name: 'タスクを追加' }).click()
  await page.goto('/tasks')
  await page.getByRole('button', { name: '静かな完了を完了' }).dispatchEvent('click')
  await expect(page.locator('.dynamic-cake')).toHaveCount(0)
  await expect(page.locator('.cake-crumb')).toHaveCount(0)
  await expect(page.getByRole('status')).toContainText('ごちそうさま！')
})

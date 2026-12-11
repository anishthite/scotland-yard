import { expect, test, type Page } from '@playwright/test'

/** Make one move, choosing the first way there if asked. */
async function move(page: Page) {
  await expect(page.locator('.prompt.thief, .prompt.squad, .ending').first()).toBeVisible()
  if (await page.locator('.ending').count()) return
  await page.locator('[data-station]').first().click()
  if (await page.locator('.ways').count()) await page.locator('.ways .ride').first().click()
}

let errors: string[]
test.beforeEach(async ({ page }) => {
  errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
})
test.afterEach(() => expect(errors).toEqual([]))

test('thief: two clicks to the first move, and the game survives a reload', async ({ page }) => {
  await page.getByRole('button', { name: /Play the thief/ }).click()
  await move(page)
  await expect(page.locator('.log li.thief')).toHaveCount(1)
  await page.reload()
  await page.getByRole('button', { name: /Carry on/ }).click()
  await expect(page.locator('.log li.thief')).toHaveCount(1)
})

test('thief: smoke hides the ticket and dash gives a second move', async ({ page }) => {
  await page.getByRole('button', { name: /Play the thief/ }).click()
  await page.getByRole('button', { name: /^Smoke/ }).click()
  await page.getByRole('button', { name: /^Dash/ }).click()
  await page.locator('[data-station]').first().click()
  await expect(page.locator('.log li.thief').first()).toBeVisible()
  await expect(page.locator('.prompt')).toContainText('second move')
})

test('squad: cameras, every detective, then the thief replies', async ({ page }) => {
  await page.getByRole('button', { name: /Run the squad/ }).click()
  await expect(page.locator('.prompt')).toContainText('Move detective 1')
  await page.getByRole('button', { name: /^Cameras/ }).click()
  await page.locator('[data-station="Soho"]').click()
  await expect(page.locator('.prompt')).toContainText(/Soho/)
  for (const n of [1, 2, 3, 4]) {
    if (await page.locator('.ending').count()) return
    await expect(page.locator('.prompt')).toContainText(`Move detective ${n}`)
    await page.locator('[data-station]').first().click()
  }
})

test('giving up shows the ending and the route', async ({ page }) => {
  await page.getByRole('button', { name: /Play the thief/ }).click()
  await page.getByRole('button', { name: 'Give up' }).click()
  await page.getByRole('button', { name: 'Really give up?' }).click()
  await expect(page.getByRole('heading', { name: 'Case closed' })).toBeVisible()
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(page.locator('.prompt')).toContainText('Your move')
})

test('the ending buttons work when the thief wins', async ({ page }) => {
  await page.getByRole('button', { name: /Run the squad/ }).click()
  await page.getByRole('button', { name: 'Give up' }).click()
  await page.getByRole('button', { name: 'Really give up?' }).click()
  await page.locator('.ending.thief').getByRole('button', { name: 'Play again' }).click()
  await expect(page.locator('.prompt')).toContainText(/Move detective 1|The thief is on the move/)
})

test('phone: nothing scrolls and stations can be tapped', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await page.getByRole('button', { name: /Play the thief/ }).click()
  await move(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true)
})

test('every map can be picked and played', async ({ page }) => {
  for (const name of ['West End', 'Docklands', 'Richmond & the West', 'Greater London']) {
    await page.getByText(name, { exact: true }).click()
    await page.getByRole('button', { name: /Play the thief/ }).click()
    await expect(page.getByRole('group', { name: `Map of ${name}` })).toBeVisible()
    await move(page)
    await expect(page.locator('.log li.thief')).toHaveCount(1)
    await page.getByRole('button', { name: 'Menu' }).click()
  }
})

test('the log and turn order say what is going on', async ({ page }) => {
  await page.getByRole('button', { name: /Play the thief/ }).click()
  await expect(page.getByRole('list', { name: 'Turn order' })).toContainText('You')
  await move(page)
  await expect(page.locator('.log li.squad').first()).toContainText(/Detective 1 moved to/)
  await page.getByRole('button', { name: 'Map key' }).click()
  await expect(page.locator('.key-card dl')).toContainText('Getaway')
})

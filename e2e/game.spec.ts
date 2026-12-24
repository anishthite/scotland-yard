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

test('squad: every station the thief could be at is marked, and nothing else', async ({ page }) => {
  await page.getByRole('button', { name: /Run the squad/ }).click()
  await expect(page.locator('.prompt')).toContainText('Move detective 1')
  const marks = await page.evaluate(() => {
    const g = JSON.parse(localStorage.getItem('london-pursuit/game/2')!)
    return { possible: g.belief.filter((w: number) => w > 0).length, shown: document.querySelectorAll('.station.maybe').length, thief: document.querySelectorAll('.board .thief').length, haze: document.querySelectorAll('.belief').length }
  })
  expect(marks.shown + marks.thief).toBe(marks.possible)
  expect(marks.haze).toBe(0)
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
  for (const name of ['New York', 'San Francisco', 'Paris', 'Tokyo', 'Berlin', 'London']) {
    await page.getByText(name, { exact: true }).click()
    await page.getByRole('button', { name: /Play the thief/ }).click()
    await expect(page.getByRole('group', { name: `Map of ${name}` })).toBeVisible()
    await move(page)
    await expect(page.locator('.log li.thief')).toHaveCount(1)
    await page.getByRole('button', { name: 'Menu' }).click()
  }
})

test('only stations you can move to light up their lines when pointed at', async ({ page }) => {
  await page.getByRole('button', { name: /Play the thief/ }).click()
  await expect(page.locator('.route.peek')).toHaveCount(0)
  await page.locator('[data-station] .halo').first().hover()
  await expect(page.locator('.route.peek')).not.toHaveCount(0)
  await page.locator('.station:not(.can) .dot').last().hover({ force: true })
  await expect(page.locator('.route.peek')).toHaveCount(0)
})

test('the log and turn order say what is going on', async ({ page }) => {
  await page.getByRole('button', { name: /Play the thief/ }).click()
  await expect(page.getByRole('list', { name: 'Turn order' })).toContainText('You')
  await move(page)
  await expect(page.locator('.log li.squad').first()).toContainText(/Detective 1 moved to/)
  await page.getByRole('button', { name: 'Map key' }).click()
  await expect(page.locator('.key-card dl')).toContainText('Getaway')
})

test('tutorial: a newcomer can play the guided heist to the end', async ({ page }) => {
  const coach = page.locator('.coach')
  const next = () => coach.getByRole('button', { name: 'Next' }).click()
  const go = async (station: string) => {
    await expect(coach).not.toHaveClass(/waiting/)
    await page.locator(`[data-station="${station}"]`).click()
  }
  await page.getByRole('button', { name: /Learn to play/ }).click()
  await next()
  await next()
  await go('Covent Garden')
  await expect(coach).toContainText('The alarm went off')
  await next()
  await expect(page.locator('[data-station]')).toHaveCount(0) // nothing to tap until Smoke is on
  await page.getByRole('button', { name: /^Smoke/ }).click()
  await go('Holborn')
  await go('Bank')
  await page.getByRole('button', { name: /^Dash/ }).click()
  await go('Tower Hill')
  await go('Greenwich')
  await expect(coach).toContainText('Watch the clock')
  await next()
  await go('Canary Wharf')
  await go('Stratford')
  await expect(page.getByRole('heading', { name: 'You got away with £13m' })).toBeVisible()
  await page.locator('.ending').getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'How to play' }).click()
  await expect(page.getByRole('dialog')).toContainText('What the police know')
})

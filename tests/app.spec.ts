import { test, expect, type Page } from '@playwright/test'
import { storageKey } from '../src/storage.ts'

async function translate(page: Page, signal: string) {
  await page.getByRole('textbox').fill(signal)
  await page.getByRole('button', { name: 'Перевести сигнал' }).click()
}

test('Full flow, source trace, confidence explanation, alternative, library and species change', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Мурлычет' }).click()
  await page.getByRole('combobox').selectOption('touch')
  await page.getByRole('button', { name: 'Перевести сигнал' }).click()
  await expect(page.locator('.main-version h3')).toHaveText('Спокойствие и удовольствие')
  await expect(page.getByRole('link', { name: 'PDSA' })).toHaveAttribute(
    'href',
    /pdsa.org.uk.*cat-body-language/,
  )
  await page.getByText('Почему такой результат?').click()
  await expect(page.locator('.main-version .evidence')).toContainText('При поглаживании (+1)')
  await expect(page.locator('.main-version .evidence')).toContainText('3 совпадения')
  await page.getByText('Тревога или дискомфорт').click()
  await expect(page.locator('.alternatives details[open] a')).toBeVisible()
  await page.getByRole('button', { name: /Высокая уверенность/ }).click()
  await expect(page.getByRole('dialog')).toContainText('не вероятность')
  await page.keyboard.press('Escape')
  await page.getByText('Собака', { exact: true }).click()
  await expect(page.getByText('Недостаточно данных')).toBeVisible()
  await page.getByRole('button', { name: 'Источники' }).click()
  await expect(page.getByRole('dialog')).toContainText('Dogs Trust')
  await page.getByRole('dialog').getByText('Кролик', { exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Rabbit.org')
  await page.getByRole('button', { name: 'Закрыть' }).click()
  await expect(page.getByRole('radio', { name: 'Собака' })).toBeChecked()
})

test('Uncertain result, vote changes rank, reload, history, reset restores original ordering', async ({
  page,
}) => {
  await page.goto('/')
  await translate(page, 'Мурлычет')
  const title = page.locator('.main-version h3')
  await expect(title).toHaveText('Спокойствие и удовольствие')
  await page.getByRole('button', { name: 'Нет', exact: true }).click()
  await expect(page.locator('.receipt')).toContainText('0 → −1')
  await expect(title).toHaveText('Тревога или дискомфорт')
  await expect(page.locator('.confidence')).toContainText('Низкая')
  await page.reload()
  await expect(title).toHaveText('Тревога или дискомфорт')
  await translate(page, 'МУРЛЫЧЕТ!')
  await expect(page.locator('.feedback')).toHaveCount(0)
  await page.getByRole('button', { name: 'Адаптация' }).click()
  await expect(page.locator('.log')).toContainText('«Мурлычет»')
  await expect(page.locator('.log')).toContainText('0 → −1')
  await page.getByText('Сбросить адаптацию').click()
  await page.getByText('Отмена').click()
  await page.getByText('Сбросить адаптацию').click()
  await page.getByRole('button', { name: 'Сбросить', exact: true }).click()
  await expect(title).toHaveText('Спокойствие и удовольствие')
  await page.reload()
  await expect(title).toHaveText('Спокойствие и удовольствие')
  await expect(page.locator('.feedback')).toBeVisible()
  await page.getByRole('button', { name: 'Да', exact: true }).click()
  await expect(page.locator('.receipt')).toContainText('0 → +1')
})

test('Input validation, unrecognized behaviour, no obsolete result while editing', async ({
  page,
}) => {
  await page.goto('/')
  await translate(page, '  ')
  await expect(page.getByRole('alert')).toContainText('Опишите сигнал')
  await translate(page, 'Считает звёзды')
  await expect(page.getByText('Недостаточно данных')).toBeVisible()
  await page.getByText('Уточнить сигнал').click()
  await expect(page.getByRole('textbox')).toBeFocused()
  await translate(page, 'Шипит')
  await page.getByRole('button', { name: 'Очистить сигнал' }).click()
  await expect(page.locator('.answer')).toHaveCount(0)
})

test('Storage blocked or malformed, app remains usable', async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, '{"votes":[null]}'), storageKey)
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('Не удалось')
  await translate(page, 'Мяукает у миски')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('Storage disabled')
      },
    }),
  )
  await page.reload()
  await translate(page, 'Мяукает у миски')
  await expect(page.getByRole('alert')).toContainText('Не удалось')
  await expect(page.locator('.main-version h3')).toHaveText('Ожидание еды')
})

test('Loading state and retry after a failed rule bundle request', async ({ page }) => {
  let release!: () => void
  const pause = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(
    /\/App-.*\.js$/,
    async (route) => {
      await pause
      await route.abort()
    },
    { times: 1 },
  )
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('status')).toContainText('Загружаем')
  release()
  await page.getByText('Повторить').click()
  await expect(page.getByRole('textbox')).toBeVisible()
})

for (const width of [320, 375, 390, 520, 768, 801, 1024, 1440]) {
  test('Responsive controls and no horizontal overflow at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await page.getByText('Кролик', { exact: true }).click()
    await page.getByText('Топает', { exact: true }).click()
    await page.getByRole('combobox').selectOption('noise')
    await page.getByText('Перевести сигнал', { exact: true }).click()
    await expect(page.locator('.main-version h3')).toHaveText('Предупреждение об опасности')
    if (width <= 800) await expect(page.locator('.result h2')).toBeInViewport()
    await page.getByText('Почему такой результат?').click()
    expect(
      await page
        .locator('.pet')
        .evaluateAll((nodes) => nodes.every((el) => el.scrollTop === 0)),
    ).toBeTruthy()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.getByRole('button', { name: 'Адаптация' }).click()
    await expect(page.getByRole('dialog')).toBeInViewport()
    expect(
      await page.locator('dialog').evaluate((el) => el.scrollWidth === el.clientWidth),
    ).toBeTruthy()
  })
}

test('Animated startup resolves to mobile form, combined signals and advice for petting', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#splash')).toBeVisible()
  expect(
    await page
      .locator('.pulse-art')
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBeGreaterThan(1)
  await expect(page.locator('#splash')).toHaveCount(0)
  await page.getByText('Собака', { exact: true }).click()
  await page.selectOption('select', 'touch')
  await translate(page, 'Прыгает и гавкает вертит хвостом')
  await expect(page.locator('.main-version h3')).toHaveText('Всплеск возбуждения')
  await expect(page.locator('.detected span')).toHaveText([
    'Прыгает',
    'гавкает',
    'вертит хвостом',
  ])
  await expect(page.locator('.advice')).toContainText('паузу в поглаживании')
  await expect(page.locator('.main-version .links a')).toHaveCount(3)
  await page.getByText('Почему такой результат?').click()
  await expect(page.locator('.main-version .evidence')).toContainText('учтён в совете')
  await expect(page.locator('.main-version .evidence')).toContainText('3 совпадения')
})

test('Reduced motion, implicit context and feedback surviving reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await translate(page, 'Пока я её глажу, кошка мурчит')
  await expect(page.locator('.auto-context')).toContainText('При поглаживании')
  await expect(page.locator('.answer')).toHaveCSS('animation-name', 'none')
  await page.getByRole('button', { name: 'Да', exact: true }).click()
  await page.reload()
  await expect(page.locator('.receipt')).toContainText('0 → +1')
  await page.getByRole('button', { name: 'Адаптация' }).click()
  await expect(page.locator('.log')).toContainText('При поглаживании')
})

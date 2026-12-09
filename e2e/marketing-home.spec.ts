import { test, expect } from '@playwright/test'

test.describe('marketing home', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('renders the locked H1 above the fold', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /Ghost watches your design system in production\. You pick the canon\. Ghost measures the drift\. You decide what matters\./,
      }),
    ).toBeVisible()
    await expect(page.getByText('Design-system reality scanner · v0.4')).toBeVisible()
  })

  test('exposes both CTAs', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: /^See the demo$/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /^Connect your Figma$/ })).toBeVisible()
  })

  test('shows the hire signal in the footer', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText(/Built solo\. Hire signal:/)).toBeVisible()
  })

  test('renders the today and soon split', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: /today/i })).toBeVisible()
    await expect(page.getByRole('region', { name: /soon/i })).toBeVisible()
  })

  test('smoke page links back to marketing home', async ({ page }) => {
    await page.goto('/smoke')
    await page.getByRole('link', { name: /marketing home/i }).click()
    await expect(page).toHaveURL('/')
    await expect(
      page.getByRole('heading', { level: 1, name: /Ghost watches your design system/ }),
    ).toBeVisible()
  })

  test('HowItReadsTheGap deep links land on the /process anchors', async ({ page }) => {
    await page.goto('/')
    // Click the first step link "Figma library"
    const figmaLibLink = page.getByRole('link', { name: /Figma library/i })
    await expect(figmaLibLink).toHaveAttribute('href', '/process#read-figma')
    // Verify the target anchor exists on /process
    await page.goto('/process#read-figma')
    await expect(page.locator('#read-figma')).toBeAttached()
  })
})

import { test, expect } from '@playwright/test'

test('demo route renders with banner and meridian heading', async ({ page }) => {
  await page.goto('/demo')
  await expect(
    page.getByText(/This is a live demo on prepared data\. Connect Figma to scan your own\./),
  ).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: /Meridian/ })).toBeVisible()
})

test('demo route renders the comparison slider primitive', async ({ page }) => {
  await page.goto('/demo')
  await expect(page.getByTestId('comparison-slider')).toBeVisible()
})

test('demo route renders the view mode switcher', async ({ page }) => {
  await page.goto('/demo')
  await expect(page.getByRole('button', { name: /Slider/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Side by Side/ })).toBeVisible()
})

test('switching to Side by Side renders the two labeled panels', async ({ page }) => {
  await page.goto('/demo')
  await page.getByRole('button', { name: 'Side by Side' }).click()
  await expect(page.locator('[data-mode="side-by-side"]')).toBeVisible()
  await expect(page.getByText('Design system', { exact: true })).toBeVisible()
  await expect(page.getByText('Production', { exact: true })).toBeVisible()
})

test('the report opens on the highest ranked finding', async ({ page }) => {
  await page.goto('/demo')
  await expect(page.getByTestId('deviation-panel')).toContainText('Button/Primary')
  await expect(page.getByTestId('severity-breakdown')).toBeHidden()
})

test('closing the detail reaches the severity breakdown', async ({ page }) => {
  await page.goto('/demo')
  await page.getByRole('button', { name: 'Close panel' }).click()
  await expect(page.getByTestId('severity-breakdown')).toBeVisible()
  await expect(page.getByTestId('deviation-panel')).toBeHidden()
})

test('clicking a deviation row opens the detail panel', async ({ page }) => {
  await page.goto('/demo')
  await page.getByTestId('deviation-row-dev-nav-height').click()
  await expect(page.getByTestId('deviation-panel')).toBeVisible()
  await expect(page.getByTestId('deviation-panel')).toContainText('NavBar')
})

test('demo overview renders dashboard and navigates to scan report', async ({ page }) => {
  await page.goto('/demo/overview')
  await expect(page.getByRole('heading', { level: 1, name: /Latest scan/ })).toBeVisible()
  await expect(page.getByText(/Overall fidelity/i)).toBeVisible()
  await page.getByRole('link', { name: /Scan report/ }).click()
  await expect(page).toHaveURL('/demo')
  await expect(page.getByTestId('comparison-slider')).toBeVisible()
})

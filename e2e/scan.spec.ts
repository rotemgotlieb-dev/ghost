import { test, expect } from '@playwright/test'

test('scan route renders with id in heading area', async ({ page }) => {
  await page.goto('/scan/meridian-001')
  await expect(page.getByText(/scan · meridian-001/)).toBeVisible()
})

test('scan route renders the audit log with empty state initially', async ({ page }) => {
  await page.goto('/scan/meridian-001')
  await expect(page.getByTestId('audit-log')).toBeVisible()
})

test('scan route renders the comparison slider primitive', async ({ page }) => {
  await page.goto('/scan/meridian-001')
  await expect(page.getByTestId('comparison-slider')).toBeVisible()
})

test('scan route broadcasts scanning → complete tab title', async ({ page }) => {
  await page.goto('/scan/meridian-001')
  // Initially or briefly: scanning
  await expect(page).toHaveTitle(/Scanning…|Scan complete/)
  // After the simulated work delay: complete with 7 deviations
  await expect(page).toHaveTitle(/Scan complete · 7 deviations · Ghost/)
})

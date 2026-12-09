import { test, expect } from '@playwright/test'

test('atlas route renders the computed header and the row list', async ({ page }) => {
  await page.goto('/scan/atlas-042')
  const meta = page.getByTestId('workspace-meta')
  await expect(meta).toBeVisible()
  // The count is computed from the parsed array, so the assertion is on the
  // rendered string rather than on a number typed into the component.
  await expect(meta).toContainText('247 findings')
  await expect(meta).toContainText('63 components')
  await expect(page.getByTestId('finding-list')).toBeVisible()
  await expect(page.getByRole('option')).toHaveCount(247)
})

test('j then k moves the selected row', async ({ page }) => {
  await page.goto('/scan/atlas-042')
  // Rows render on the server, so wait for the workspace to say its keyboard
  // is live rather than racing hydration with the first keystroke.
  await expect(
    page.locator('[data-testid="triage-workspace"][data-keyboard="live"]'),
  ).toBeAttached()
  const first = page.getByRole('option').first()
  await expect(first).toHaveAttribute('aria-selected', 'true')

  await page.keyboard.press('j')
  await expect(first).toHaveAttribute('aria-selected', 'false')
  await expect(page.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true')

  await page.keyboard.press('k')
  await expect(first).toHaveAttribute('aria-selected', 'true')
})

test('an id that names no scan renders the empty state', async ({ page }) => {
  await page.goto('/scan/no-such-scan')
  await expect(page.getByTestId('unknown-scan')).toBeVisible()
  await expect(page.getByText('No scan with that id.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'atlas-042' })).toBeVisible()
  await expect(page.getByTestId('finding-list')).toHaveCount(0)
})

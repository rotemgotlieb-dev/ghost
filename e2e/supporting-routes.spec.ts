import { test, expect } from '@playwright/test'

test.describe('supporting routes', () => {
  test('/process renders deep-link anchors', async ({ page }) => {
    await page.goto('/process')
    await expect(
      page.getByRole('heading', { level: 1, name: /building Ghost in the open/i }),
    ).toBeVisible()
    await expect(page.locator('#read-figma')).toBeAttached()
    await expect(page.locator('#read-dom')).toBeAttached()
    await expect(page.locator('#diff')).toBeAttached()
  })

  test('/changelog renders the v0.4 entry', async ({ page }) => {
    await page.goto('/changelog')
    await expect(page.getByText(/step 0 \+ step 1 ops baseline ready/i)).toBeVisible()
  })

  test('/status renders the 4 services', async ({ page }) => {
    await page.goto('/status')
    await expect(page.getByRole('heading', { level: 1, name: /Ghost is/i })).toBeVisible()
    // 4 service rows: app, db, redis, figma
    await expect(page.getByText(/^app$/)).toBeVisible()
    await expect(page.getByText(/^db$/)).toBeVisible()
    await expect(page.getByText(/^redis$/)).toBeVisible()
    await expect(page.getByText(/^figma$/)).toBeVisible()
  })

  test('/api/status returns the locked shape', async ({ request }) => {
    const res = await request.get('/api/status')
    expect(res.ok()).toBe(true)
    const body = await res.json()
    expect(body).toMatchObject({
      ok: expect.any(Boolean),
      version: expect.any(String),
      uptime: expect.any(Number),
      app: expect.any(String),
      db: expect.any(String),
      redis: expect.any(String),
      figma: expect.any(String),
      services: expect.any(Object),
      ts: expect.any(String),
    })
  })

  test('/connect placeholder links to /demo', async ({ page }) => {
    await page.goto('/connect')
    await expect(
      page.getByRole('heading', { level: 1, name: /Connect Figma lands in v0\.5/ }),
    ).toBeVisible()
    const tryDemoLink = page.getByRole('link', { name: /Try the demo/i })
    await expect(tryDemoLink).toHaveAttribute('href', '/demo')
  })
})

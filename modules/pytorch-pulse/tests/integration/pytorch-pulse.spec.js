const { test, expect } = require('@playwright/test')

const snapshot = {
  meta: { demo: true },
  domains: [{
    id: 'crcr', name: 'CRCR', status: 'planned', description: 'Cross-repository compatibility health.',
    source: 'CRCR HUD', refresh: 'Bounded cadence',
    metrics: [
      { label: 'Relay health', value: 'Pending', detail: 'Separate PR and nightly', tone: 'neutral' },
      { label: 'Backends', value: 'Pending', detail: 'Configured level', tone: 'neutral' },
    ],
    highlights: ['Keep pull-request relay and nightly health separate.'],
  }],
  actions: [{ title: 'Publish a CRCR aggregation contract', domain: 'CRCR', detail: 'Preserve evidence links.' }],
  sources: [{ name: 'CRCR HUD', role: 'Relay health and evidence', status: 'planned' }],
}

test.describe('PyTorch workspace module @pytorch-pulse', () => {
  test('opens the overview and follows a domain deep link', async ({ page }) => {
    await page.route('**/api/modules/pytorch-pulse/overview', (route) => route.fulfill({ json: snapshot }))
    await page.goto('/#/pytorch-pulse/overview')

    await expect(page.getByRole('heading', { name: 'One operational picture for the PyTorch team.' })).toBeVisible()
    await page.getByRole('link', { name: /Open CRCR/ }).click()
    await expect(page).toHaveURL(/pytorch-pulse\/crcr/)
    await expect(page.getByRole('heading', { name: 'CRCR' })).toBeVisible()
    await expect(page.getByText('Keep pull-request relay and nightly health separate.')).toBeVisible()
  })
})

import { expect, test } from '@playwright/test'

test('shows the dashboard and hides RBAC navigation for a user without roles', async ({ page }) => {
  await page.goto('/admin', { waitUntil: 'networkidle' })

  // login
  await page.fill('#field-email', 'dev@payloadcms.com')
  await page.fill('#field-password', 'test')
  await page.click('.form-submit button')

  // should show dashboard
  await expect(page).toHaveTitle(/Dashboard/, { timeout: 25000 })
  await expect(page.getByRole('heading', { name: /^Welcome/ })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Collections' })).toBeVisible()
  await expect(page.getByRole('link', { name: /^(Roles|Permissions)$/ })).toHaveCount(0)
})

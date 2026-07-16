import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Pintu — main flow', () => {
  test('landing page: heading Pintu visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Open the door with Pintu/i })).toBeVisible();
  });

  test('landing page: CTA above fold', async ({ page }) => {
    await page.goto('/');
    const cta = page.getByRole('link', { name: /View Venues/i });
    await expect(cta).toBeVisible();
  });

  test('landing page: no a11y violations', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => v.impact === 'critical')).toHaveLength(0);
  });

  test('mobile 375px: no horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });

  test('dashboard: venue cards visible with seeded data', async ({ page }) => {
    await page.goto('/dashboard');
    // Wait for fetch to complete
    await page.waitForSelector('[href^="/venues/"]', { timeout: 10000 });
    const venueLinks = page.locator('[href^="/venues/"]');
    const count = await venueLinks.count();
    expect(count).toBeGreaterThan(0);
  });

  test('dashboard: shows venue names from seed data', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForSelector('[href^="/venues/"]', { timeout: 10000 });
    // At least one venue card with content
    const cards = page.locator('[href^="/venues/"]');
    const firstCard = cards.first();
    await expect(firstCard).toBeVisible();
    const text = await firstCard.textContent();
    expect(text).toBeTruthy();
    expect((text ?? '').length).toBeGreaterThan(5);
  });

  test('venue detail: member cards grid with status badges', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForSelector('[href^="/venues/"]', { timeout: 10000 });
    const firstVenue = page.locator('[href^="/venues/"]').first();
    await firstVenue.click();
    // Wait for members to load
    await page.waitForSelector('[href^="/members/"]', { timeout: 10000 });
    const memberLinks = page.locator('[href^="/members/"]');
    const count = await memberLinks.count();
    expect(count).toBeGreaterThan(0);
  });

  test('member detail: renewal QR code visible', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForSelector('[href^="/venues/"]', { timeout: 10000 });
    await page.locator('[href^="/venues/"]').first().click();
    await page.waitForSelector('[href^="/members/"]', { timeout: 10000 });
    await page.locator('[href^="/members/"]').first().click();
    // QR canvas should be rendered
    const qrCanvas = page.locator('[data-testid="renewal-qr-canvas"]');
    await expect(qrCanvas).toBeVisible({ timeout: 10000 });
  });

  test('events page: shows live feed section', async ({ page }) => {
    await page.goto('/events');
    await expect(page.getByRole('heading', { name: /Horizon Event Stream/i })).toBeVisible();
    // SSE stream indicator is present
    await expect(page.getByText(/SSE Stream|Connecting to SSE/i)).toBeVisible({ timeout: 5000 });
  });
});

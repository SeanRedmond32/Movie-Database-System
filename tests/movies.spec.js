// @ts-check
import { test, expect } from '@playwright/test';

test('home page displays popular movies', async ({ page }) => {
  await page.route('**/3/movie/popular**', async (route) => {
    await route.fulfill({
      json: {
        page: 1,
        results: [
          {
            id: 123,
            title: 'Playwright Test Movie',
            release_date: '2026-01-01',
            overview: 'A movie used to verify the home page.',
            poster_path: null,
          },
        ],
        total_pages: 1,
        total_results: 1,
      },
    });
  });

  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Movie Search' })).toBeVisible();
  await expect(page.getByRole('row', { name: /Playwright Test Movie/ })).toContainText('2026-01-01');
  await expect(page.getByText('A movie used to verify the home page.')).toBeVisible();
});

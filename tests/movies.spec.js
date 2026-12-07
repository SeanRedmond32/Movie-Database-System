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

  await expect(page.getByRole('heading', { name: 'Movies' })).toBeVisible();
  await expect(page.getByLabel('Browse:')).toHaveValue('popular');

  const movieRow = page.getByRole('row').filter({ hasText: 'Playwright Test Movie' });
  await expect(movieRow).toBeVisible();
  await expect(movieRow).toContainText('2026-01-01');
  await expect(movieRow).toContainText('A movie used to verify the home page.');
  await expect(movieRow.getByText('No image')).toBeVisible();
});

test('movie page displays details, cast, and recommendations', async ({ page }) => {
  await page.route('**/3/movie/123/credits**', async (route) => {
    await route.fulfill({
      json: {
        cast: [
          {
            id: 456,
            name: 'Playwright Actor',
            profile_path: null,
          },
        ],
      },
    });
  });

  await page.route('**/3/movie/123/recommendations**', async (route) => {
    await route.fulfill({
      json: {
        results: [
          {
            id: 789,
            title: 'Recommended Test Movie',
            poster_path: null,
          },
        ],
      },
    });
  });

  await page.route(/\/3\/movie\/123\?/, async (route) => {
    await route.fulfill({
      json: {
        title: 'Playwright Movie Details',
        overview: 'A movie used to verify the details page.',
        release_date: '2026-02-02',
        poster_path: null,
        vote_average: 8.25,
        vote_count: 42,
        budget: 100000000,
        revenue: 300000000,
      },
    });
  });

  await page.goto('/movie/123');

  await expect(page.getByRole('heading', { name: 'Playwright Movie Details' })).toBeVisible();
  await expect(page.getByText('Release date: 2026-02-02')).toBeVisible();
  await expect(page.getByText('A movie used to verify the details page.')).toBeVisible();
  await expect(page.getByText('Playwright Actor')).toBeVisible();
  await expect(page.getByText('Recommended Test Movie')).toBeVisible();
});

test('movie page searches movies featuring an actor', async ({ page }) => {
  await page.route('**/3/movie/123/credits**', async (route) => {
    await route.fulfill({
      json: {
        cast: [
          {
            id: 456,
            name: 'Playwright Actor',
            profile_path: null,
          },
        ],
      },
    });
  });

  await page.route('**/3/movie/123/recommendations**', async (route) => {
    await route.fulfill({ json: { results: [] } });
  });

  await page.route(/\/3\/movie\/123\?/, async (route) => {
    await route.fulfill({
      json: {
        title: 'Playwright Movie Details',
        overview: 'A movie used to verify the details page.',
        release_date: '2026-02-02',
        poster_path: null,
        vote_average: 8.25,
        vote_count: 42,
        budget: 100000000,
        revenue: 300000000,
      },
    });
  });

  await page.route('**/3/person/456/movie_credits**', async (route) => {
    await route.fulfill({
      json: {
        cast: [
          {
            id: 789,
            title: 'Another Playwright Movie',
            release_date: '2026-05-05',
            overview: 'A movie featuring the selected actor.',
            poster_path: null,
          },
        ],
      },
    });
  });

  await page.goto('/movie/123');
  await page.getByRole('link', { name: 'Movies featuring Playwright Actor' }).click();

  await expect(page).toHaveURL(/\/\?actorId=456&actorName=Playwright%20Actor$/);
  await expect(page.getByRole('heading', { name: 'Movies featuring Playwright Actor' })).toBeVisible();
  const movieRow = page.getByRole('row').filter({ hasText: 'Another Playwright Movie' });
  await expect(movieRow).toBeVisible();
  await expect(movieRow).toContainText('2026-05-05');
  await expect(movieRow).toContainText('A movie featuring the selected actor.');
});

test('home page searches for movies', async ({ page }) => {
  await page.route('**/3/movie/popular**', async (route) => {
    await route.fulfill({
      json: { page: 1, results: [], total_pages: 0, total_results: 0 },
    });
  });

  await page.route(/\/3\/search\/movie\?.*query=playwright/, async (route) => {
    await route.fulfill({
      json: {
        page: 1,
        results: [
          {
            id: 321,
            title: 'Playwright Search Result',
            release_date: '2026-03-03',
            overview: 'A movie returned by search.',
            poster_path: null,
          },
        ],
        total_pages: 1,
        total_results: 1,
      },
    });
  });

  await page.goto('/');
  await page.getByLabel('Search movies').fill('playwright');
  await page.getByRole('button', { name: 'Search' }).click();

  const movieRow = page.getByRole('row').filter({ hasText: 'Playwright Search Result' });
  await expect(movieRow).toBeVisible();
  await expect(movieRow).toContainText('2026-03-03');
  await expect(movieRow).toContainText('A movie returned by search.');
});

test('home page filters movies by category', async ({ page }) => {
  await page.route('**/3/movie/popular**', async (route) => {
    await route.fulfill({
      json: { page: 1, results: [], total_pages: 0, total_results: 0 },
    });
  });

  await page.route('**/3/movie/top_rated**', async (route) => {
    await route.fulfill({
      json: {
        page: 1,
        results: [
          {
            id: 654,
            title: 'Top Rated Playwright Movie',
            release_date: '2026-04-04',
            overview: 'A movie returned by the top-rated filter.',
            poster_path: null,
          },
        ],
        total_pages: 1,
        total_results: 1,
      },
    });
  });

  await page.goto('/');
  await page.getByLabel('Browse:').selectOption('top_rated');

  await expect(page.getByLabel('Browse:')).toHaveValue('top_rated');
  const movieRow = page.getByRole('row').filter({ hasText: 'Top Rated Playwright Movie' });
  await expect(movieRow).toBeVisible();
  await expect(movieRow).toContainText('2026-04-04');
  await expect(movieRow).toContainText('A movie returned by the top-rated filter.');
});


import { test, expect } from '@playwright/test';

test.describe('Network Resilience & Edge-Case Mocking', () => {
  test('Simulasi Error 500: UI menangani kegagalan server Global Feed dengan aman', async ({
    page,
  }) => {
    // Intercept baik /api/articles/feed maupun /api/articles?* dan paksa kembalikan 500
    await page.route('**/api/articles**', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          errors: {
            body: ['Internal Server Error - Database Connection Failed'],
          },
        }),
      });
    });

    await page.goto('/');

    // 1. Pastikan aplikasi tidak blank/crash dan navigasi utama tetap ter-render
    await expect(page.getByRole('link', { name: 'Global Feed' })).toBeVisible();

    // 2. Pastikan tidak ada kartu artikel asli (a.preview-link) yang dirender
    // Catatan: .article-preview tetap ada 1 buah karena dipakai sebagai wrapper teks status
    await expect(page.locator('a.preview-link')).toHaveCount(0);
  });

  test('Simulasi Network Latency: Memverifikasi indikator loading saat jaringan lambat', async ({
    page,
  }) => {
    // Intercept request dan tunda respons selama 2.5 detik sebelum melanjutkan atau fulfill
    await page.route('**/api/articles?*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          articles: [
            {
              slug: 'delayed-article-test',
              title: 'Artikel Setelah Simulasi Latensi 2.5 Detik',
              description: 'Pengujian ketahanan jaringan lambat menggunakan Playwright route.',
              body: 'Konten artikel.',
              tagList: ['performance', 'mocking'],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              favorited: false,
              favoritesCount: 10,
              author: {
                username: 'qa-architect',
                bio: null,
                image: 'https://api.realworld.show/images/smiley-cyrus.jpeg',
                following: false,
              },
            },
          ],
          articlesCount: 1,
        }),
      });
    });

    await page.goto('/');

    // 1. Segera setelah halaman dibuka, indikator loading harus terlihat karena respons ditahan
    await expect(page.getByText('Loading articles...')).toBeVisible();

    // 2. Setelah jeda 2.5 detik selesai, indikator loading hilang dan artikel mock muncul
    await expect(page.getByText('Loading articles...')).toBeHidden({ timeout: 5000 });
    await expect(
      page.getByRole('heading', { name: 'Artikel Setelah Simulasi Latensi 2.5 Detik' }),
    ).toBeVisible();
  });

  test('Simulasi Edge-Case Empty State: Menampilkan pesan saat tidak ada artikel tersedia', async ({
    page,
  }) => {
    await page.route('**/api/articles?*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          articles: [],
          articlesCount: 0,
        }),
      });
    });

    await page.goto('/');

    await expect(page.getByText('No articles are here... yet.')).toBeVisible();
  });
});
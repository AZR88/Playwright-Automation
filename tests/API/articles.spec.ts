import { test, expect } from '@playwright/test';
import { ArticlesResponseSchema } from '../../schemas/article.schema';

test('GET /api/articles - Validasi Kontrak Data Backend', async ({ request }) => {
  const response = await request.get('https://api.realworld.show/api/articles?limit=1', {
    headers: {
      Accept: 'application/json',
      Referer: 'https://demo.realworld.show/',
    },
  });

  expect(response.status()).toBe(200);

  // Gunakan tipe 'unknown' alih-alih 'any' karena data dari jaringan belum tervalidasi
  const responseBody: unknown = await response.json();

  // Eksekusi validasi skema Zod
  const validation = ArticlesResponseSchema.safeParse(responseBody);

  // Format pesan error tanpa ternary di dalam blok asersi utama
  expect(
    validation.success,
    `PELANGGARAN SKEMA BACKEND:\n${JSON.stringify(validation.error?.format() ?? {}, null, 2)}`,
  ).toBe(true);

  expect(validation.success, `PELANGGARAN SKEMA BACKEND:\n${errorDetail}`).toBe(true);
});

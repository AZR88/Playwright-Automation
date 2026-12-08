import { test } from '../../fixtures/api-context.fixture';
import { expect } from '@playwright/test';

test('State Preparation: POST Artikel via Auth Fixture', async ({ authRequest }) => {
  const response = await authRequest.post('https://api.realworld.show/api/articles', {
    data: {
      article: {
        title: `Fixture Article ${Date.now()}`,
        description: 'Dibuat menggunakan Custom API Fixture',
        body: 'Kode bersih, tanpa boilerplate fs.readFileSync di dalam file tes.',
      },
    },
  });

  expect(response.status()).toBe(201);
});

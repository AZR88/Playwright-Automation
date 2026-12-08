import { test as setup, expect } from '../fixtures/test-base';

setup('Autentikasi dan simpan state per browser', async ({ page, request, loginPage }) => {
  const email = process.env.TEST_USER_EMAIL || 'Admintest@gmail.com';
  const password = process.env.TEST_USER_PASSWORD || 'admin1234';
  const username = 'AdmintestQA';

  // 1. Self-Healing: Pastikan user terdaftar di backend sebelum login UI
  // Jika user sudah ada, server akan mengembalikan 422 (aman untuk diabaikan)
  await request.post('https://api.realworld.show/api/users', {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    data: {
      user: {
        username,
        email,
        password,
      },
    },
  });

  // 2. Lakukan login via UI untuk mendapatkan session & localStorage token
  await page.goto('/');
  await loginPage.navigasiKeLogin();
  await loginPage.login(email, password);
  await loginPage.submitLogin();

  // Tingkatkan timeout menjadi 20 detik untuk mengantisipasi cold start server demo publik
  await expect(page.getByText('Your Feed')).toBeVisible({ timeout: 20000 });

  // 3. Simpan storageState untuk seluruh browser matrix
  await page.context().storageState({ path: 'playwright/.auth/chromium.json' });
  await page.context().storageState({ path: 'playwright/.auth/firefox.json' });
  await page.context().storageState({ path: 'playwright/.auth/webkit.json' });
});

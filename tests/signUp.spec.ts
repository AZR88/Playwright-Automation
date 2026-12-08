import { test, expect } from '../fixtures/test-base';

// Pastikan tes registrasi selalu dimulai dalam keadaan logged-out (bersih dari storageState)
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication - User Registration Flow', () => {
  test('Sign Up Positive: Berhasil mendaftarkan akun baru secara dinamis', async ({
    page,
    signUpPage,
  }) => {
    const timestamp = Date.now();
    const dynamicUser = {
      username: `qauser_${timestamp}`,
      email: `qauser_${timestamp}@example.com`,
      password: 'PasswordKuat123!',
    };

    // Intercept POST /api/users agar tes deterministik tanpa mengotori database live
    await page.route('**/api/users', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            user: {
              email: dynamicUser.email,
              username: dynamicUser.username,
              bio: null,
              image: 'https://api.realworld.show/images/smiley-cyrus.jpeg',
              token: 'mock-registration-jwt-token',
            },
          }),
        });
      } else {
        await route.continue();
      }
    });

    await page.goto('/');
    await signUpPage.navigasiKeSignUp();
    await signUpPage.fillRegistrationForm(
      dynamicUser.username,
      dynamicUser.email,
      dynamicUser.password,
    );
    await signUpPage.submitSignUp();

    // Verifikasi user langsung diarahkan ke halaman utama dan nama profil muncul di navbar
    await expect(page.getByText('Your Feed')).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('link', { name: dynamicUser.username })).toBeVisible();
  });

  test('Sign Up Negative: Menampilkan pesan error saat email sudah terdaftar (422)', async ({
    page,
    signUpPage,
  }) => {
    await page.route('**/api/users', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 422,
          contentType: 'application/json',
          body: JSON.stringify({
            errors: {
              email: ['has already been taken'],
              username: ['has already been taken'],
            },
          }),
        });
      } else {
        await route.continue();
      }
    });

    await page.goto('/');
    await signUpPage.navigasiKeSignUp();
    await signUpPage.fillRegistrationForm('existinguser', 'existing@example.com', 'Password123!');
    await signUpPage.submitSignUp();

    await expect(signUpPage.errorMessages).toBeVisible();
    await expect(signUpPage.errorMessages).toContainText('email has already been taken');
  });
});

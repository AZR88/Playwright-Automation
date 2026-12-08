import { test, expect } from '../fixtures/test-base';
import loginData from '../data/users.json';

test.use({ storageState: { cookies: [], origins: [] } });

// Pisahkan data berdasarkan perilaku yang diharapkan agar setiap tes deterministik
const disabledButtonCases = loginData.filter((d) => d.validationType === 'button_disabled');
const successCases = loginData.filter((d) => d.validationType === 'success');
const errorCases = loginData.filter(
  (d) => d.validationType !== 'button_disabled' && d.validationType !== 'success',
);

for (const data of disabledButtonCases) {
  test(`Login Validation [Button Disabled]: ${data.scenario}`, async ({ page, loginPage }) => {
    await page.goto('/');
    await loginPage.navigasiKeLogin();
    await loginPage.login(data.email, data.password);

    await expect(page.getByRole('button', { name: 'Sign in' })).toBeDisabled();
  });
}

for (const data of successCases) {
  test(`Login Positive: ${data.scenario}`, async ({ page, loginPage }) => {
    await page.goto('/');
    await loginPage.navigasiKeLogin();
    await loginPage.login(data.email, data.password);
    await loginPage.submitLogin();

    await expect(page.getByText('Your Feed')).toBeVisible({ timeout: 20000 });
  });
}

for (const data of errorCases) {
  test(`Login Negative: ${data.scenario}`, async ({ page, loginPage }) => {
    await page.goto('/');
    await loginPage.navigasiKeLogin();
    await loginPage.login(data.email, data.password);
    await loginPage.submitLogin();

    await expect(page.locator('.error-messages')).toBeVisible();
  });
}

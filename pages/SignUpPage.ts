import { Page, Locator } from '@playwright/test';

export class SignUpPage {
  readonly page: Page;
  readonly signUpNavLink: Locator;
  readonly usernameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signUpButton: Locator;
  readonly errorMessages: Locator;

  constructor(page: Page) {
    this.page = page;
    this.signUpNavLink = page.getByRole('link', { name: 'Sign up' });
    this.usernameInput = page.getByPlaceholder('Username');
    this.emailInput = page.getByPlaceholder('Email');
    this.passwordInput = page.getByPlaceholder('Password');
    this.signUpButton = page.getByRole('button', { name: 'Sign up' });
    this.errorMessages = page.locator('.error-messages');
  }

  async navigasiKeSignUp(): Promise<void> {
    await this.signUpNavLink.click();
  }

  async fillRegistrationForm(username: string, email: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  async submitSignUp(): Promise<void> {
    await this.signUpButton.click();
  }
}

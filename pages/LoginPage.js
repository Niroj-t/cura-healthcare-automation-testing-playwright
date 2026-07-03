const { BasePage } = require('./BasePage');

const LOGIN_FAILURE_TEXT =
  'Login failed! Please ensure the username and password are valid.';

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.usernameInput = '#txt-username';
    this.passwordInput = '#txt-password';
    this.loginBtn = '#btn-login';
  }

  async login(username, password) {
    await this.type(this.usernameInput, username);
    await this.type(this.passwordInput, password);
    await this.click(this.loginBtn);
  }

  /**
   * The failed-login banner. Located by its exact copy rather than a
   * CSS class - the class name isn't part of the app's public
   * contract and is more likely to shift than the message itself.
   */
  errorBanner() {
    return this.page.getByText(LOGIN_FAILURE_TEXT);
  }

  async getErrorMessage() {
    const locator = this.errorBanner();
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent())?.trim() ?? '';
  }
}

module.exports = { LoginPage, LOGIN_FAILURE_TEXT };

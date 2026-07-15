const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { LoginPage, LOGIN_FAILURE_TEXT } = require('../pages/LoginPage');
const { AppointmentPage } = require('../pages/AppointmentPage');
const config = require('../utils/config');

test.describe('Login flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('valid credentials log the user into the appointment page', async ({ page }) => {
    const home = new HomePage(page);
    const login = new LoginPage(page);
    const appointment = new AppointmentPage(page);

    await home.goToLogin();
    await expect(page).toHaveURL(/#login/);

    await login.login(config.USERNAME, config.PASSWORD);

    // Successful login lands on the appointment page; the facility
    // dropdown being visible is our signal that login worked.
    await expect(page.locator(appointment.facilitySelect)).toBeVisible();
    await expect(page).toHaveURL(/#appointment/);
  });

  test('invalid credentials show the login failure message', async ({ page }) => {
    const home = new HomePage(page);
    const login = new LoginPage(page);

    await home.goToLogin();
    await login.login('not-a-real-user', 'not-a-real-password');

    // A failed login re-renders the login page rather than navigating
    // away, so we should still be on #login, not #appointment.
    await expect(page).toHaveURL(/#login/);

    await expect(login.errorBanner()).toBeVisible();
    const message = await login.getErrorMessage();
    expect(message).toBe(LOGIN_FAILURE_TEXT);
  });

  test('empty credentials show the login failure message', async ({ page }) => {
    const home = new HomePage(page);
    const login = new LoginPage(page);

    await home.goToLogin();

    // The username/password inputs have no client-side "required"
    // validation, so submitting blank fields goes through to the
    // server and should come back with the same failure banner as
    // invalid credentials, rather than being blocked before submit.
    await login.login('', '');

    await expect(page).toHaveURL(/#login/);
    await expect(login.errorBanner()).toBeVisible();
    const message = await login.getErrorMessage();
    expect(message).toBe(LOGIN_FAILURE_TEXT);
  });
});

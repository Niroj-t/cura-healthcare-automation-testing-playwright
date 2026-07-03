const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { LoginPage } = require('../pages/LoginPage');
const { AppointmentPage } = require('../pages/AppointmentPage');
const { ConfirmationPage } = require('../pages/ConfirmationPage');
const config = require('../utils/config');

test.describe('Appointment booking flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // One full run per facility. Login and the confirmation-title check
  // are shared boilerplate, but the booking step and the confirmation
  // content are facility-specific, so each iteration is a real test
  // rather than a copy of the same request three times.
  for (const facility of config.FACILITIES) {
    test(`a logged-in user can book an appointment at ${facility}`, async ({ page }) => {
      const home = new HomePage(page);
      const login = new LoginPage(page);
      const appointment = new AppointmentPage(page);
      const confirmation = new ConfirmationPage(page);

      await test.step('Navigate to login page', async () => {
        await home.goToLogin();
        await expect(page).toHaveURL(/#login/);
      });

      await test.step('Log in with valid credentials', async () => {
        await login.login(config.USERNAME, config.PASSWORD);
      });

      await test.step('Confirm login lands on the appointment page', async () => {
        await expect(page).toHaveURL(/#appointment/);
        await expect(page.locator(appointment.facilitySelect)).toBeVisible();
      });

      await test.step(`Book an appointment at ${facility}`, async () => {
        await appointment.bookAppointment({
          facility,
          visitDate: config.VISIT_DATE,
          comment: config.COMMENT,
        });

        // If the form's date field hadn't finished registering with the
        // page's model in time, the first Book click can be a no-op.
        // Give it a moment, then retry once before failing the test.
        let stillOnAppointment = false;
        try {
          await page.waitForURL(/#summary/, { timeout: 4000 });
        } catch (err) {
          if (err.name !== 'TimeoutError') throw err; // surface real errors
          stillOnAppointment = true;
        }
        if (stillOnAppointment) {
          await appointment.click(appointment.bookBtn);
        }
      });

      await test.step('Verify the confirmation page', async () => {
        await expect(page).toHaveURL(/#summary/);
        await expect(page.locator(confirmation.title)).toBeVisible();
        const title = await confirmation.getTitle();
        expect(title).toContain('Appointment Confirmation');

        // The confirmation page echoes back the facility that was
        // actually booked, in a details table below the header. We
        // don't pin down that table's exact markup (it lives outside
        // the header container above) - scanning the full page body
        // for the facility name is more robust than guessing at a
        // specific selector, while still catching a regression where
        // the wrong facility's <option> value got booked.
        const bodyText = await page.locator('body').innerText();
        expect(bodyText).toContain(facility);
      });
    });
  }
});

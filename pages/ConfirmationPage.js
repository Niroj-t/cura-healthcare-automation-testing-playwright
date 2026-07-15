const { BasePage } = require('./BasePage');

class ConfirmationPage extends BasePage {
  constructor(page) {
    super(page);
    // The site reuses <h2> for several section headers ("Make
    // Appointment", etc.), so we scope to the confirmation panel
    // specifically rather than matching the first h2 on the page.
    this.title = 'div.col-xs-12.text-center h2';
  }

  async getTitle() {
    // .first() guards against a Playwright strict-mode error if this
    // selector ever matches more than one element on the page.
    const locator = this.page.locator(this.title).first();
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent())?.trim() ?? '';
  }
}

module.exports = { ConfirmationPage };

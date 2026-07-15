const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.makeAppointmentBtn = '#btn-make-appointment';
  }

  async goToLogin() {
    await this.click(this.makeAppointmentBtn);
  }
}

module.exports = { HomePage };

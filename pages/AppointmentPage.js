const { BasePage } = require('./BasePage');
const config = require('../utils/config');

class AppointmentPage extends BasePage {
  constructor(page) {
    super(page);
    this.facilitySelect = '#combo_facility';
    this.readmissionCheckbox = '#chk_hospotal_readmission';
    this.programRadio = '#radio_program_medicare';
    this.visitDateInput = '#txt_visit_date';
    this.commentTextarea = '#txt_comment';
    this.bookBtn = '#btn-book-appointment';
  }

  /**
   * Books an appointment using the values supplied, defaulting to
   * whatever is configured in utils/config.js.
   */
  async bookAppointment({
    facility = config.FACILITY,
    visitDate = config.VISIT_DATE,
    comment = config.COMMENT,
  } = {}) {
    await this.selectByLabel(this.facilitySelect, facility);
    await this.check(this.readmissionCheckbox);
    await this.check(this.programRadio);

    // The visit-date field is driven by a JS date-picker widget, so a
    // plain fill()/type() doesn't always register with the page's
    // model. Set it directly and fire the relevant events instead.
    await this.setValueViaJs(this.visitDateInput, visitDate);

    await this.type(this.commentTextarea, comment);
    await this.click(this.bookBtn);
  }
}

module.exports = { AppointmentPage };

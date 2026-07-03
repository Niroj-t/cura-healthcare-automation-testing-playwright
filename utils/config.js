/**
 * Central configuration for the Cura Healthcare automation suite.
 * Values can be overridden via environment variables so the same
 * suite can run locally, in CI, or headless without code changes.
 */
module.exports = {
  // Application URL
  BASE_URL: process.env.BASE_URL || 'https://katalon-demo-cura.herokuapp.com/',

  // Execution settings
  HEADLESS: process.env.HEADLESS ? process.env.HEADLESS === 'true' : true,

  // Test credentials (demo)
  USERNAME: process.env.CURA_USERNAME || 'John Doe',
  PASSWORD: process.env.CURA_PASSWORD || 'ThisIsNotAPassword',

  // Test data
  FACILITY: process.env.CURA_FACILITY || 'Hongkong CURA Healthcare Center',
  // Every option in the facility <select>. Used to drive the
  // appointment-booking test across all three facilities instead of
  // just the default one above, so a facility-specific regression
  // (e.g. only Seoul's option value is wrong) can't hide behind a
  // single hard-coded happy path.
  FACILITIES: [
    'Tokyo CURA Healthcare Center',
    'Hongkong CURA Healthcare Center',
    'Seoul CURA Healthcare Center',
  ],
  // NOTE: this field expects US-style MM/DD/YYYY. The previous default,
  // "20/03/2026", isn't valid in that format (there's no 20th month) and
  // was silently rejected by the page's date widget, which is why the
  // booking form never became valid enough for "Book Appointment" to work.
  VISIT_DATE: process.env.CURA_VISIT_DATE || '03/20/2026',
  COMMENT: process.env.CURA_COMMENT || 'Automation test appointment',
};

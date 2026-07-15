# Cura Healthcare Automation Testing — Playwright (JavaScript)

This is a JavaScript/Playwright rewrite of the original Python + Selenium
project. It targets the same demo app:

Domain: https://katalon-demo-cura.herokuapp.com/

## Tested features

1. **Login flow** — open the login page via "Make Appointment" on the
   home page, sign in with valid credentials, and confirm the
   appointment page loaded.
2. **Appointment booking flow** — log in, select a facility, tick the
   hospital-readmission checkbox, choose a program, enter a visit date
   and comment, submit, and verify the confirmation page.

## Project structure

```
cura-playwright-js/
├── package.json
├── playwright.config.js
├── pages/
│   ├── BasePage.js          # shared click / type / isVisible helpers
│   ├── HomePage.js
│   ├── LoginPage.js
│   ├── AppointmentPage.js
│   └── ConfirmationPage.js
├── tests/
│   ├── login.spec.js
│   └── appointment.spec.js
└── utils/
    └── config.js            # URL, credentials, test data, env overrides
```


## Setup

```bash
npm install
npx playwright install --with-deps   # downloads Chromium/Firefox/WebKit
```

## Running the tests

```bash
npm test                 # headless, all 3 browsers (chromium/firefox/webkit)
npm run test:headed      # see the browser
npm run test:ui          # Playwright's interactive UI mode
npx playwright test --project=chromium   # single browser
npm run report           # open the last HTML report
```

## Configuration

`utils/config.js` reads overrides from environment variables so you
don't have to edit code to change environments or credentials:

| Variable         | Default                                          |
|-------------------|---------------------------------------------------|
| `BASE_URL`        | `https://katalon-demo-cura.herokuapp.com/`         |
| `HEADLESS`         | `true`                                            |
| `CURA_USERNAME`    | `John Doe`                                        |
| `CURA_PASSWORD`    | `ThisIsNotAPassword`                              |
| `CURA_FACILITY`    | `Hongkong CURA Healthcare Center`                 |
| `CURA_VISIT_DATE`  | `20/03/2026`                                      |
| `CURA_COMMENT`     | `Automation test appointment`                     |

Example:

```bash
HEADLESS=false npm test
```

## CI/CD

A GitHub Actions workflow at `.github/workflows/playwright.yml` runs the
suite automatically:

- **Triggers:** every `push` and every `pull_request`, on any branch.
- **Steps:** checks out the repo, installs dependencies with `npm ci`,
  installs the Playwright browsers, then runs `npx playwright test`.
- **Reporting:** the suite is configured with the `allure-playwright`
  reporter (see `playwright.config.js`), which writes raw result files to
  `allure-results/`. After the run — whether tests pass or fail — those
  files are uploaded as a build artifact named **`allure-results`**, and
  the Playwright HTML report is uploaded as **`playwright-report`**.

To view a run's Allure results locally, download the `allure-results`
artifact from the GitHub Actions run, then:

```bash
npm run allure:generate   # builds allure-report/ from allure-results/
npm run allure:open       # opens it in a browser
```

(Generating/opening the report requires a local Java runtime, since the
`allure` command-line tool depends on it.)

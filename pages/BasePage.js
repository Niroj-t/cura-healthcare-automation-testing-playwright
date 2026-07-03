/**
 * BasePage
 * Thin wrapper around Playwright's Page object providing the same
 * click / type / isVisible vocabulary used by the original Selenium
 * BasePage, so the rest of the Page Object Model reads almost
 * identically to the Python version.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Click an element once it is visible and enabled.
   * @param {string} selector
   */
  async click(selector) {
    const locator = this.page.locator(selector);
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /**
   * Check a checkbox/radio input. Unlike click(), this is idempotent -
   * safe to call even if the step is retried, since it's a no-op if
   * the input is already checked.
   * @param {string} selector
   */
  async check(selector) {
    const locator = this.page.locator(selector);
    await locator.waitFor({ state: 'visible' });
    await locator.check();
  }

  /**
   * Clear an input and type the given text into it. (Playwright's
   * fill() already replaces the full value, so a separate "clear"
   * call first is unnecessary.)
   * @param {string} selector
   * @param {string} text
   */
  async type(selector, text) {
    const locator = this.page.locator(selector);
    await locator.waitFor({ state: 'visible' });
    await locator.fill(text);
  }

  /**
   * Some inputs (notably date pickers) are wired up to a JS widget
   * rather than a plain <input>, and don't reliably accept
   * locator.fill()/type() from a real browser context. This sets the
   * value directly via the native input value setter and fires
   * input/change events so any Angular/JS listeners pick it up.
   * @param {string} selector
   * @param {string} text
   */
  async setValueViaJs(selector, text) {
    const locator = this.page.locator(selector);
    await locator.waitFor({ state: 'visible' });
    await locator.evaluate((el, value) => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      ).set;
      setter.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, text);

    // Confirm the value actually stuck rather than assuming it did -
    // some datepicker widgets can silently reject or reformat it.
    const actual = await locator.inputValue();
    if (actual !== text) {
      throw new Error(
        `setValueViaJs: expected "${selector}" to hold "${text}" but found "${actual}"`
      );
    }
  }

  /**
   * Select an option from a <select> element by its visible text.
   * @param {string} selector
   * @param {string} label
   */
  async selectByLabel(selector, label) {
    const locator = this.page.locator(selector);
    await locator.waitFor({ state: 'visible' });
    await locator.selectOption({ label });
  }

  /**
   * Returns whether an element is visible. Unlike the other helpers,
   * this never throws for a missing/hidden element - it resolves to
   * false, matching what the method name promises.
   * @param {string} selector
   * @param {number} [timeout]
   * @returns {Promise<boolean>}
   */
  async isVisible(selector, timeout = 5000) {
    const locator = this.page.locator(selector);
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * @param {string} selector
   * @returns {Promise<string>}
   */
  async getText(selector) {
    const locator = this.page.locator(selector);
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent())?.trim() ?? '';
  }
}

module.exports = { BasePage };

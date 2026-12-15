import { $, driver } from '@wdio/globals';

/**
 * Locator helpers.
 *
 * Android: the app is built with Jetpack Compose and exposes its test tags as
 * resource-ids WITHOUT a package prefix (e.g. "btn_log_in"), so the plain `id`
 * strategy (which adds "ph.billeasev2.mobile:id/") does not match. UiSelector
 * resourceId() matches them exactly.
 *
 * iOS: locators are UNVERIFIED (no Mac available). They assume the same test tags
 * are exposed as accessibility identifiers, and fall back to visible labels.
 * Check them with Appium Inspector on a Mac before the first iOS run.
 */
export const byTag = (tag) =>
    driver.isAndroid ? `android=new UiSelector().resourceId("${tag}")` : `~${tag}`;

export const byText = (text) =>
    driver.isAndroid
        ? `android=new UiSelector().text("${text}")`
        : `-ios predicate string:label == "${text}" OR value == "${text}"`;

export const byDesc = (desc) => `~${desc}`;

export default class BasePage {
    /** Pick the locator for the current platform: { android, ios } */
    $(locator) {
        if (typeof locator === 'string') return $(locator);
        return $(driver.isAndroid ? locator.android : locator.ios);
    }

    async tap(element) {
        await element.waitForDisplayed();
        await element.click();
    }

    /**
     * Replace a field's text.
     * Android: clear() + setValue() is unreliable on this app's Compose fields
     * (the password field ends up holding literal "*" characters, and the email
     * field sometimes appends instead of replacing), so the text is set directly.
     */
    async type(element, text) {
        const el = await element;
        await el.waitForDisplayed();
        if (driver.isAndroid) {
            await driver.execute('mobile: replaceElementValue', { elementId: el.elementId, text });
        } else {
            await el.clearValue();
            if (text) await el.setValue(text);
        }
        await this.hideKeyboard();
    }

    async hideKeyboard() {
        try {
            if (await driver.isKeyboardShown()) await driver.hideKeyboard();
        } catch {
            /* keyboard already hidden */
        }
    }

    async textOf(element) {
        const el = await element;
        await el.waitForDisplayed();
        return el.getText();
    }

    /** True if the element shows up within `timeout` ms. */
    async isShown(element, timeout = 3000) {
        try {
            await (await element).waitForDisplayed({ timeout });
            return true;
        } catch (err) {
            // Only a plain "not displayed in time" means false; surface anything else
            if (/still not displayed|still not existing|wasn't found|not found/i.test(err.message)) return false;
            throw err;
        }
    }

    /** Tap a point given as a fraction of an element's size (for links inside a text block). */
    async tapAtFraction(element, fx, fy) {
        const el = await element;
        await el.waitForDisplayed();
        const r = await driver.getElementRect(el.elementId);
        const x = Math.round(r.x + r.width * fx);
        const y = Math.round(r.y + r.height * fy);
        await driver
            .action('pointer', { parameters: { pointerType: 'touch' } })
            .move({ x, y })
            .down()
            .pause(80)
            .up()
            .perform();
    }

    async swipe(direction) {
        if (driver.isAndroid) {
            const { width, height } = await driver.getWindowSize();
            await driver.execute('mobile: swipeGesture', {
                left: Math.round(width * 0.1),
                top: Math.round(height * 0.25),
                width: Math.round(width * 0.8),
                height: Math.round(height * 0.35),
                direction,
                percent: 0.75,
            });
        } else {
            await driver.execute('mobile: swipe', { direction });
        }
    }

    async goBackWithSystemButton() {
        await driver.back();
    }
}

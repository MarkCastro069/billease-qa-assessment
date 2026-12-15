import { driver } from '@wdio/globals';
import BasePage, { byTag, byText, byDesc } from './BasePage.js';

// Carousel slides in order. The carousel auto-advances about every 3 seconds.
export const SLIDES = [
    'Shop at 10,000+ stores with Billease',
    'Build your Credit limit',
    'Trusted by Kim and millions of Filipinos',
];

class OnboardingPage extends BasePage {
    get logo() { return this.$(byDesc('logo')); }
    get getStartedButton() { return this.$(byTag('btn_continue')); }
    get getStartedLabel() { return this.$(byText('Get started')); }

    get slideTitle() {
        return this.$({
            android: 'android=new UiSelector().textMatches("^(Shop at|Build your|Trusted by) .*")',
            ios: `-ios predicate string:${SLIDES.map((s) => `label == "${s}"`).join(' OR ')}`,
        });
    }

    async isOpen(timeout = 10000) {
        return this.isShown(this.getStartedButton, timeout);
    }

    /** Current slide title. Waits out the moment mid-animation when no title is on screen. */
    async currentSlide() {
        let title;
        await driver.waitUntil(
            async () => {
                try {
                    title = await (await this.slideTitle).getText();
                    return SLIDES.includes(title);
                } catch {
                    return false;
                }
            },
            { timeout: 10000, interval: 200, timeoutMsg: 'No carousel slide title found' }
        );
        return title;
    }

    async tapGetStarted() {
        await this.tap(this.getStartedButton);
    }
}

export default new OnboardingPage();

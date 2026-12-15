import { expect, browser } from '@wdio/globals';
import OnboardingPage, { SLIDES } from '../../pages/OnboardingPage.js';
import LandingPage from '../../pages/LandingPage.js';
import { resetAppData, restartApp, dismissNotificationPrompt } from '../helpers/app.js';

// These run in order: they start from a fresh app state and walk through onboarding.
describe('Onboarding', () => {
    before(async () => {
        await resetAppData();
    });

    it('TC-ONB-01 first launch shows the welcome carousel', async () => {
        await expect(await OnboardingPage.isOpen()).toBe(true);
        await expect(OnboardingPage.logo).toBeDisplayed();
        await expect(SLIDES).toContain(await OnboardingPage.currentSlide());
        await expect(OnboardingPage.getStartedButton).toBeDisplayed();
    });

    it('TC-ONB-03 swiping moves between carousel slides', async () => {
        // The carousel auto-advances forward, so swipe BACK (right) and expect the
        // previous slide: auto-advance alone can never produce that.
        let current = await OnboardingPage.currentSlide();
        if (current === SLIDES[0]) {
            // First slide has no previous one; wait for auto-advance to move on
            await browser.waitUntil(async () => (await OnboardingPage.currentSlide()) !== SLIDES[0], {
                timeout: 10000,
                timeoutMsg: 'Carousel did not leave the first slide',
            });
            current = await OnboardingPage.currentSlide();
        }
        const expected = SLIDES[SLIDES.indexOf(current) - 1];
        await OnboardingPage.swipe('right');
        await expect(await OnboardingPage.currentSlide()).toBe(expected);
    });

    it('TC-ONB-02 Get started opens the landing screen', async () => {
        await OnboardingPage.tapGetStarted();
        await LandingPage.waitForOpen();
        await expect(LandingPage.orderValueLabel).toBeDisplayed();
        await expect(LandingPage.logInButton).toBeDisplayed();
        await expect(LandingPage.signUpButton).toBeDisplayed();
    });

    it('TC-ONB-04 carousel is skipped on later launches', async () => {
        await restartApp();
        await dismissNotificationPrompt();
        await LandingPage.waitForOpen();
        await expect(await OnboardingPage.isOpen(2000)).toBe(false);
    });
});

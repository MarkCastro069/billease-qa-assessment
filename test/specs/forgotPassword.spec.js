import { expect, driver } from '@wdio/globals';
import LandingPage from '../../pages/LandingPage.js';
import LoginPage from '../../pages/LoginPage.js';
import ForgotPasswordPage, { FORGOT_PASSWORD_ERRORS } from '../../pages/ForgotPasswordPage.js';
import AccountRecoveryPage from '../../pages/AccountRecoveryPage.js';
import { openLanding, goOffline, goOnline } from '../helpers/app.js';
import { DATA } from '../data/testData.js';

describe('Forgot password', () => {
    beforeEach(async () => {
        await openLanding();
        await LandingPage.tapLogIn();
        await LoginPage.tapForgotPassword();
        await expect(await ForgotPasswordPage.isOpen()).toBe(true);
    });

    it('TC-FP-03 Forgot password screen shows all elements', async () => {
        await expect(ForgotPasswordPage.title).toHaveText('Forgot password?');
        await expect(ForgotPasswordPage.backButton).toBeDisplayed();
        await expect(ForgotPasswordPage.contactField).toBeDisplayed();
        await expect(ForgotPasswordPage.resetButton).toBeDisplayed();
    });

    it('TC-FP-04 empty field shows a validation error', async () => {
        await ForgotPasswordPage.enterContact('');
        await ForgotPasswordPage.tapReset();
        await expect(ForgotPasswordPage.error()).toBeDisplayed();
        await expect(await ForgotPasswordPage.isOpen()).toBe(true);
    });

    it('TC-FP-05 invalid email format shows a validation error', async () => {
        await ForgotPasswordPage.enterContact(DATA.emailNoDomain);
        await ForgotPasswordPage.tapReset();
        await expect(ForgotPasswordPage.error(FORGOT_PASSWORD_ERRORS.invalid)).toBeDisplayed();
    });

    it('TC-FP-06 mobile number too short shows a validation error', async () => {
        await ForgotPasswordPage.enterContact(DATA.shortMobile);
        await ForgotPasswordPage.tapReset();
        await expect(ForgotPasswordPage.error(FORGOT_PASSWORD_ERRORS.invalid)).toBeDisplayed();
    });

    it('TC-FP-13 back arrow returns to Log in', async () => {
        await ForgotPasswordPage.tapBack();
        await expect(await LoginPage.isOpen()).toBe(true);
    });

    // Sends a real request to production: excluded unless RUN_PROD_REQUESTS=1.
    it('TC-FP-07 unregistered email does not reveal whether the account exists @prod-request', async () => {
        await ForgotPasswordPage.enterContact(DATA.unregisteredEmail);
        await ForgotPasswordPage.tapReset();
        await expect(await AccountRecoveryPage.isOpen()).toBe(true);
        await expect(AccountRecoveryPage.continueButton).toBeDisplayed();
        await expect(AccountRecoveryPage.cancelButton).toBeDisplayed();
        // No wording that confirms or denies the account
        const page = await driver.getPageSource();
        await expect(page).not.toMatch(/not found|does not exist|doesn't exist|no account|not registered/i);
    });

    // Sends a real request to production: excluded unless RUN_PROD_REQUESTS=1.
    it('TC-FP-14 CANCEL leaves Account recovery without sending anything @prod-request', async () => {
        await ForgotPasswordPage.enterContact(DATA.unregisteredEmail);
        await ForgotPasswordPage.tapReset();
        await expect(await AccountRecoveryPage.isOpen()).toBe(true);
        await AccountRecoveryPage.tapCancel(); // CONTINUE is never tapped
        await expect(AccountRecoveryPage.title).not.toBeDisplayed({ wait: 5000 });
        // Note: the app lands on the landing screen, not Log in (Issues tab, TC-FP-14)
        await expect(await LandingPage.isOpen()).toBe(true);
    });

    // Known bug (Issues tab, TC-FP-09): expected to FAIL until fixed.
    // Android only: Appium cannot switch an iOS device or simulator offline.
    describe('offline', () => {
        afterEach(async () => {
            if (driver.isAndroid) await goOnline();
        });

        it('TC-FP-09 no internet shows a clear message [known bug] @android-only', async function () {
            if (!driver.isAndroid) this.skip();
            await ForgotPasswordPage.enterContact(DATA.offlineEmail);
            await goOffline();
            await ForgotPasswordPage.tapReset();
            await expect(ForgotPasswordPage.noInternetMessage).toBeDisplayed({
                wait: 8000,
                message: 'No "no internet" message was shown after tapping Reset offline',
            });
        });
    });
});

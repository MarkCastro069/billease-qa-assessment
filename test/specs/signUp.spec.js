import { expect, driver } from '@wdio/globals';
import LandingPage from '../../pages/LandingPage.js';
import LoginPage from '../../pages/LoginPage.js';
import SignUpPage, { SIGNUP_ERRORS } from '../../pages/SignUpPage.js';
import LegalPage from '../../pages/LegalPage.js';
import { openLanding } from '../helpers/app.js';
import { DATA } from '../data/testData.js';

// Sign up is never completed: SignUpPage.submit() refuses to submit with consent ticked,
// and every submit below uses at least one invalid field.
describe('Sign up', () => {
    beforeEach(async () => {
        await openLanding();
        await LandingPage.tapLogIn();
        await LoginPage.tapSignUp(); // TC-SU-19 needs Sign up opened from Log in
        await expect(await SignUpPage.isOpen()).toBe(true);
    });

    it('TC-SU-02 Sign up screen shows all elements', async () => {
        await expect(SignUpPage.backButton).toBeDisplayed();
        await expect(SignUpPage.logo).toBeDisplayed();
        await expect(SignUpPage.title).toBeDisplayed();
        await expect(SignUpPage.mobileField).toBeDisplayed();
        await expect(SignUpPage.emailField).toBeDisplayed();
        await expect(SignUpPage.consentCheckbox).toBeDisplayed();
        await expect(SignUpPage.consentText).toHaveText(expect.stringContaining('Privacy Policy'));
        await expect(SignUpPage.consentText).toHaveText(expect.stringContaining('Terms & Conditions'));
        await expect(SignUpPage.signUpButton).toBeDisplayed();
    });

    // Known accessibility issue (Issues tab, TC-SU-02): expected to FAIL until fixed.
    it('TC-SU-02 consent checkbox is exposed as a checkbox to screen readers [known bug] @android-only', async function () {
        if (!driver.isAndroid) this.skip();
        await expect(await SignUpPage.consentCheckboxIsAccessible()).toBe(true);
    });

    it('TC-SU-03 Privacy Policy opens and back keeps typed values', async () => {
        await SignUpPage.enterMobile(DATA.shortMobile);
        await SignUpPage.enterEmail(DATA.validFormatEmail);
        await SignUpPage.openPrivacyPolicy();
        await expect(await LegalPage.isPrivacyPolicyOpen()).toBe(true);
        await LegalPage.tapBack();
        await expect(await SignUpPage.isOpen()).toBe(true);
        await expect(await SignUpPage.fieldValue('mobile')).toBe(DATA.shortMobile);
        await expect(await SignUpPage.fieldValue('email')).toBe(DATA.validFormatEmail);
    });

    it('TC-SU-04 Terms & Conditions opens and back returns to Sign up', async () => {
        await SignUpPage.openTerms();
        await expect(await LegalPage.isTermsOpen()).toBe(true);
        await LegalPage.tapBack();
        await expect(await SignUpPage.isOpen()).toBe(true);
    });

    it('TC-SU-05 consent checkbox ticks and unticks', async () => {
        // The checkbox exposes no checked state, so its state is read from the consent error.
        await SignUpPage.submit(); // empty form: nothing can be sent
        const consentError = SignUpPage.fieldError('consent', SIGNUP_ERRORS.consentRequired);
        await expect(consentError).toBeDisplayed();

        await SignUpPage.toggleConsent(); // tick
        await expect(consentError).not.toBeDisplayed({ wait: 3000 });

        await SignUpPage.toggleConsent(); // untick
        await SignUpPage.submit(); // still an empty form
        await expect(consentError).toBeDisplayed();
    });

    it('TC-SU-06 everything empty shows an error for every field', async () => {
        await SignUpPage.submit();
        await expect(SignUpPage.fieldError('mobile', SIGNUP_ERRORS.mobileRequired)).toBeDisplayed();
        await expect(SignUpPage.fieldError('email', SIGNUP_ERRORS.emailRequired)).toBeDisplayed();
        await expect(SignUpPage.fieldError('consent', SIGNUP_ERRORS.consentRequired)).toBeDisplayed();
    });

    it('TC-SU-07 mobile number too short is rejected', async () => {
        await SignUpPage.enterMobile(DATA.shortMobile);
        await SignUpPage.submit();
        await expect(SignUpPage.fieldError('mobile', SIGNUP_ERRORS.invalidMobile)).toBeDisplayed();
    });

    it('TC-SU-08 mobile number too long is rejected', async () => {
        await SignUpPage.enterMobile(DATA.longMobile);
        await SignUpPage.submit();
        await expect(SignUpPage.fieldError('mobile', SIGNUP_ERRORS.invalidMobile)).toBeDisplayed();
    });

    it('TC-SU-09 mobile number with letters is rejected', async () => {
        await SignUpPage.enterMobile(DATA.mobileWithLetters);
        await SignUpPage.submit();
        await expect(SignUpPage.fieldError('mobile', SIGNUP_ERRORS.invalidMobile)).toBeDisplayed();
    });

    it('TC-SU-10 email with no domain is rejected', async () => {
        await SignUpPage.enterEmail(DATA.emailNoDomain);
        await SignUpPage.submit();
        await expect(SignUpPage.fieldError('email', SIGNUP_ERRORS.invalidEmail)).toBeDisplayed();
    });

    it('TC-SU-11 email with no @ is rejected', async () => {
        await SignUpPage.enterEmail(DATA.emailNoAt);
        await SignUpPage.submit();
        await expect(SignUpPage.fieldError('email', SIGNUP_ERRORS.invalidEmail)).toBeDisplayed();
    });

    it('TC-SU-19 back arrow returns to Log in', async () => {
        await SignUpPage.tapBack();
        await expect(await LoginPage.isOpen()).toBe(true);
    });
});

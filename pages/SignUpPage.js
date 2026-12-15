import { $, driver } from '@wdio/globals';
import BasePage, { byTag, byText, byDesc } from './BasePage.js';

export const SIGNUP_ERRORS = {
    mobileRequired: 'Please enter mobile number',
    emailRequired: 'Please enter email',
    consentRequired: 'Please tick checkbox to indicate that you understand',
    invalidMobile: 'Invalid number',
    invalidEmail: 'Invalid email address',
};

const TAGS = {
    mobile: 'sign_up_mobile_text',
    email: 'signup_email_text',
};

// Where the links sit inside the consent text block, as a fraction of its width/height
// (measured on a 1080px-wide screen; may need adjusting if the text wraps differently).
const LINK_POSITIONS = {
    privacyPolicy: { fx: 0.73, fy: 0.63 },
    terms: { fx: 0.17, fy: 0.9 },
};

class SignUpPage extends BasePage {
    consentTicked = false;

    get backButton() { return this.$(byTag('back_btn')); }
    get logo() { return this.$(byDesc('Billease Logo')); }
    // The app uses a curly apostrophe here
    get title() { return this.$(byText('Let’s get started')); }
    get mobileField() { return this.$(byTag(TAGS.mobile)); }
    get emailField() { return this.$(byTag(TAGS.email)); }
    // Android exposes two nested nodes tagged "checkBox" with the same bounds; use the outer one
    get consentCheckbox() {
        return this.$({
            android: 'android=new UiSelector().resourceId("checkBox").instance(0)',
            ios: '~checkBox',
        });
    }
    get consentText() {
        return this.$({
            android: 'android=new UiSelector().textStartsWith("I have read and consented")',
            ios: '-ios predicate string:label BEGINSWITH "I have read and consented"',
        });
    }
    get signUpButton() { return this.$(byTag('sign_up')); }

    async isOpen(timeout = 10000) {
        const open = await this.isShown(this.title, timeout);
        if (open) this.consentTicked = false;
        return open;
    }

    async enterMobile(value) { await this.type(this.mobileField, value); }
    async enterEmail(value) { await this.type(this.emailField, value); }

    async fieldValue(field) {
        return (await (field === 'mobile' ? this.mobileField : this.emailField)).getText();
    }

    async toggleConsent() {
        await this.tap(this.consentCheckbox);
        this.consentTicked = !this.consentTicked;
    }

    /**
     * Tap Sign up.
     * Safety guard: the assessment forbids completing a sign-up, so this refuses to
     * submit while the consent box is ticked (the only state the app would send).
     */
    async submit() {
        if (this.consentTicked) {
            throw new Error('Refusing to submit Sign up with consent ticked (production app)');
        }
        await this.hideKeyboard();
        await this.tap(this.signUpButton);
    }

    async openPrivacyPolicy() {
        if (driver.isAndroid) {
            const { fx, fy } = LINK_POSITIONS.privacyPolicy;
            await this.tapAtFraction(this.consentText, fx, fy);
        } else {
            await this.tap(this.$(byDesc('Privacy Policy')));
        }
    }

    async openTerms() {
        if (driver.isAndroid) {
            const { fx, fy } = LINK_POSITIONS.terms;
            await this.tapAtFraction(this.consentText, fx, fy);
        } else {
            await this.tap(this.$(byDesc('Terms & Conditions')));
        }
    }

    async tapBack() { await this.tap(this.backButton); }

    /** Error under a specific field ('mobile' | 'email'), or anywhere for the consent error. */
    fieldError(field, message) {
        if (driver.isAndroid && TAGS[field]) {
            return $(`//*[@resource-id="${TAGS[field]}"]//android.widget.TextView[@text="${message}"]`);
        }
        return this.$(byText(message));
    }

    /** Android only: does the checkbox expose checkbox semantics to screen readers? */
    async consentCheckboxIsAccessible() {
        return (await (await this.consentCheckbox).getAttribute('checkable')) === 'true';
    }
}

export default new SignUpPage();

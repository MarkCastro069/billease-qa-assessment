import { $, driver } from '@wdio/globals';
import BasePage, { byTag, byText, byDesc } from './BasePage.js';

export const LOGIN_ERRORS = {
    required: 'This field is required',
    invalidIdentifier: 'Invalid email or mobile',
};

const TAGS = {
    identifier: 'login_input_email_or_phone',
    password: 'login_input_password',
};

class LoginPage extends BasePage {
    get title() { return this.$(byTag('ComposeHost_LogInScreen_title')); }
    get backButton() { return this.$(byTag('back_btn')); }
    get helpLink() { return this.$(byTag('login_link_help')); }
    get identifierField() { return this.$(byTag(TAGS.identifier)); }
    get passwordField() { return this.$(byTag(TAGS.password)); }
    get showPasswordIcon() { return this.$(byDesc('Show password')); }
    get hidePasswordIcon() { return this.$(byDesc('Hide password')); }
    get forgotPasswordLink() { return this.$(byTag('login_link_forgot_password')); }
    get logInButton() { return this.$(byTag('btn_log_in')); }
    get noAccountText() { return this.$(byText("Don't have an account?")); }
    get signUpLink() { return this.$(byTag('login_link_sign_up')); }

    async isOpen(timeout = 10000) {
        return this.isShown(this.title, timeout);
    }

    async enterIdentifier(value) {
        await this.type(this.identifierField, value);
    }

    /** Only ever called with made-up values; see the guard in submit(). */
    async enterPassword(value) {
        await this.type(this.passwordField, value);
    }

    async passwordText() {
        return (await this.passwordField).getText();
    }

    /** True if the password field is masked (Android: password flag + no plain text; iOS: secure field). */
    async isPasswordMasked(typedValue) {
        const field = await this.passwordField;
        if (driver.isAndroid) {
            const text = await field.getText();
            return (await field.getAttribute('password')) === 'true' && text !== typedValue && /^[*•]+$/.test(text);
        }
        return (await field.getAttribute('type')) === 'XCUIElementTypeSecureTextField';
    }

    /**
     * Tap Log in.
     * Safety guard: the assessment forbids submitting credentials to production,
     * so this refuses to submit when both fields hold a value.
     */
    async submit() {
        const id = await (await this.identifierField).getText();
        const pw = await this.passwordText();
        if (id && pw) {
            throw new Error('Refusing to submit an identifier and a password together (production app)');
        }
        await this.tap(this.logInButton);
    }

    /** Error message shown under a specific field: 'identifier' or 'password'. */
    fieldError(field, message) {
        if (driver.isAndroid) {
            return $(`//*[@resource-id="${TAGS[field]}"]//android.widget.TextView[@text="${message}"]`);
        }
        return this.$(byText(message));
    }

    async tapShowPassword() { await this.tap(this.showPasswordIcon); }
    async tapHidePassword() { await this.tap(this.hidePasswordIcon); }
    async tapBack() { await this.tap(this.backButton); }
    async tapHelp() { await this.tap(this.helpLink); }
    async tapForgotPassword() { await this.tap(this.forgotPasswordLink); }
    async tapSignUp() { await this.tap(this.signUpLink); }
}

export default new LoginPage();

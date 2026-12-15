import BasePage, { byTag, byText } from './BasePage.js';

export const FORGOT_PASSWORD_ERRORS = {
    invalid: 'Please enter a valid email or mobile number.',
};

class ForgotPasswordPage extends BasePage {
    get title() { return this.$(byTag('ComposeHost_ResetPassword_title')); }
    get backButton() { return this.$(byTag('back_btn')); }
    get contactField() { return this.$(byTag('text_field_contact_to_reset')); }
    get contactPlaceholder() { return this.$(byText('Enter mobile/email')); }
    get resetButton() { return this.$(byTag('btn_reset')); }

    /** Any on-screen message about connectivity (text labels only, not the input field). */
    get noInternetMessage() {
        return this.$({
            android:
                'android=new UiSelector().className("android.widget.TextView").textMatches("(?i).*(internet|connection|network|offline).*")',
            ios: '-ios predicate string:type == "XCUIElementTypeStaticText" AND (label CONTAINS[c] "internet" OR label CONTAINS[c] "connection" OR label CONTAINS[c] "network" OR label CONTAINS[c] "offline")',
        });
    }

    async isOpen(timeout = 10000) {
        return this.isShown(this.title, timeout);
    }

    async enterContact(value) {
        await this.type(this.contactField, value);
    }

    async tapReset() {
        await this.hideKeyboard();
        await this.tap(this.resetButton);
    }

    async tapBack() {
        await this.tap(this.backButton);
    }

    error(message = FORGOT_PASSWORD_ERRORS.invalid) {
        return this.$(byText(message));
    }
}

export default new ForgotPasswordPage();

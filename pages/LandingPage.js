import BasePage, { byTag, byText } from './BasePage.js';

// The screen after onboarding: installment calculator with Log in / Sign up.
class LandingPage extends BasePage {
    get orderValueLabel() { return this.$(byText('Order value')); }
    get logInButton() { return this.$(byTag('btn_log_in')); }
    get signUpButton() { return this.$(byTag('sign_up')); }

    async isOpen(timeout = 10000) {
        return this.isShown(this.logInButton, timeout);
    }

    async waitForOpen() {
        await (await this.logInButton).waitForDisplayed({ timeout: 20000 });
    }

    async tapLogIn() {
        await this.tap(this.logInButton);
    }

    async tapSignUp() {
        await this.tap(this.signUpButton);
    }
}

export default new LandingPage();

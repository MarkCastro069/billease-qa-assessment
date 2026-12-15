import BasePage, { byText } from './BasePage.js';

// Shown after Reset on Forgot password. Tests never tap CONTINUE.
class AccountRecoveryPage extends BasePage {
    get title() { return this.$(byText('Account recovery')); }
    get continueButton() { return this.$(byText('CONTINUE')); }
    get cancelButton() { return this.$(byText('CANCEL')); }
    get contactUs() { return this.$(byText('Have a problem? Contact us')); }

    async isOpen(timeout = 20000) {
        return this.isShown(this.title, timeout);
    }

    async tapCancel() {
        await this.tap(this.cancelButton);
    }
}

export default new AccountRecoveryPage();

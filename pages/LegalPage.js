import BasePage, { byText, byDesc } from './BasePage.js';

// In-app Privacy Policy and Terms & Conditions screens opened from Sign up.
class LegalPage extends BasePage {
    get privacyPolicyHeading() { return this.$(byText('PRIVACY POLICY')); }
    get termsHeading() { return this.$(byText('1. Terms')); }
    get backButton() { return this.$(byDesc('Back')); }

    async isPrivacyPolicyOpen(timeout = 10000) {
        return this.isShown(this.privacyPolicyHeading, timeout);
    }

    async isTermsOpen(timeout = 10000) {
        return this.isShown(this.termsHeading, timeout);
    }

    async tapBack() {
        await this.tap(this.backButton);
    }
}

export default new LegalPage();

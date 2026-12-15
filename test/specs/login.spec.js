import { expect } from '@wdio/globals';
import LandingPage from '../../pages/LandingPage.js';
import LoginPage, { LOGIN_ERRORS } from '../../pages/LoginPage.js';
import HelpChatPage from '../../pages/HelpChatPage.js';
import SignUpPage from '../../pages/SignUpPage.js';
import { openLanding } from '../helpers/app.js';
import { DATA } from '../data/testData.js';

describe('Login', () => {
    beforeEach(async () => {
        await openLanding();
        await LandingPage.tapLogIn();
        await expect(await LoginPage.isOpen()).toBe(true);
    });

    it('TC-LOG-03 Log in screen shows all elements', async () => {
        await expect(LoginPage.title).toHaveText('Log in');
        await expect(LoginPage.backButton).toBeDisplayed();
        await expect(LoginPage.helpLink).toBeDisplayed();
        await expect(LoginPage.identifierField).toBeDisplayed();
        await expect(LoginPage.passwordField).toBeDisplayed();
        await expect(LoginPage.showPasswordIcon).toBeExisting();
        await expect(LoginPage.forgotPasswordLink).toBeDisplayed();
        await expect(LoginPage.logInButton).toBeDisplayed();
        await expect(LoginPage.noAccountText).toBeDisplayed();
        await expect(LoginPage.signUpLink).toBeDisplayed();
    });

    it('TC-LOG-04 password is masked by default', async () => {
        await LoginPage.enterPassword(DATA.dummyPassword);
        await expect(await LoginPage.isPasswordMasked(DATA.dummyPassword)).toBe(true);
    });

    it('TC-LOG-05 show/hide password toggle', async () => {
        await LoginPage.enterPassword(DATA.dummyPassword);
        await LoginPage.tapShowPassword();
        await expect(await LoginPage.passwordText()).toBe(DATA.dummyPassword);
        await LoginPage.tapHidePassword();
        await expect(await LoginPage.isPasswordMasked(DATA.dummyPassword)).toBe(true);
    });

    it('TC-LOG-06 both fields empty blocks login with a required-field error', async () => {
        await LoginPage.submit();
        await expect(LoginPage.fieldError('identifier', LOGIN_ERRORS.required)).toBeDisplayed();
        await expect(await LoginPage.isOpen()).toBe(true);
    });

    it('TC-LOG-07 password empty shows a required-field error under Password', async () => {
        await LoginPage.enterIdentifier(DATA.validFormatEmail);
        await LoginPage.submit();
        await expect(LoginPage.fieldError('password', LOGIN_ERRORS.required)).toBeDisplayed();
        await expect(await LoginPage.isOpen()).toBe(true);
    });

    it('TC-LOG-08 invalid email format is rejected', async () => {
        await LoginPage.enterIdentifier(DATA.emailNoDomain);
        await LoginPage.submit();
        await expect(LoginPage.fieldError('identifier', LOGIN_ERRORS.invalidIdentifier)).toBeDisplayed();
    });

    it('TC-LOG-09 mobile number too short is rejected', async () => {
        await LoginPage.enterIdentifier(DATA.shortMobile);
        await LoginPage.submit();
        await expect(LoginPage.fieldError('identifier', LOGIN_ERRORS.invalidIdentifier)).toBeDisplayed();
    });

    it('TC-LOG-16 Help opens support and can be closed', async () => {
        await LoginPage.tapHelp();
        await expect(await HelpChatPage.isOpen()).toBe(true);
        await expect(HelpChatPage.messageInput).toBeDisplayed();
        await HelpChatPage.close(); // nothing is typed or sent
        await expect(await LoginPage.isOpen()).toBe(true);
    });

    it('TC-LOG-17 Sign Up link opens Sign up', async () => {
        await LoginPage.tapSignUp();
        await expect(await SignUpPage.isOpen()).toBe(true);
    });

    it('TC-LOG-18 back arrow returns to the landing screen', async () => {
        await LoginPage.tapBack();
        await expect(await LandingPage.isOpen()).toBe(true);
    });

    // Known bug (Issues tab, TC-LOG-19): expected to FAIL until fixed.
    it('TC-LOG-19 error clears once the field is fixed [known bug]', async () => {
        await LoginPage.submit();
        const error = LoginPage.fieldError('identifier', LOGIN_ERRORS.required);
        await expect(error).toBeDisplayed();
        await LoginPage.enterIdentifier(DATA.validFormatEmail);
        await expect(error).not.toBeDisplayed({ wait: 3000 });
    });
});

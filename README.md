# BillEase mobile app: QA automation

Automated regression tests for the **Login**, **Forgot password** and **Sign up** flows of the BillEase mobile app (production build from Google Play / App Store), plus onboarding, which every flow starts from.

- **Stack:** Appium 4 · WebdriverIO 10 · Mocha · JavaScript (ES modules)
- **Design:** Page Object Model. One set of specs runs on both platforms; platform differences live only in the page objects.
- **Tested app:** BillEase 4.73.2 (build 1165411), package `ph.billeasev2.mobile`

## Project structure

```
config/
  wdio.shared.conf.js     # Appium server, Mocha, timeouts, failure screenshots, optional recording
  wdio.android.conf.js    # Android capabilities (UiAutomator2)
  wdio.ios.conf.js        # iOS capabilities (XCUITest), set through env vars
pages/                    # Page objects, one per screen
  BasePage.js             # Shared actions + Android/iOS locator helpers
  OnboardingPage.js  LandingPage.js  LoginPage.js  HelpChatPage.js
  ForgotPasswordPage.js  AccountRecoveryPage.js  SignUpPage.js  LegalPage.js
test/
  specs/                  # onboarding, login, forgotPassword, signUp
  helpers/app.js          # restart/reset app, permissions, network on/off
  data/testData.js        # made-up test data only
docs/
  test-cases.xlsx         # 60 test cases with manual and automated results per platform
  bug-report.md           # 6 bugs, with platform, steps, expected/actual and evidence
  bug-evidence/           # screenshots referenced by the bug report
```

## Setup: Android (Windows, macOS or Linux)

1. Install **Node.js 20+**, **Java JDK 17** and **Android Studio** (Android SDK, platform-tools, emulator).
2. Set `JAVA_HOME` and `ANDROID_HOME`, and add `platform-tools` and `emulator` to `PATH`.
3. Install Appium and the Android driver:
   ```bash
   npm install -g appium
   appium driver install uiautomator2
   appium driver doctor uiautomator2   # should report 0 required fixes
   ```
4. Create an emulator **with a Google Play system image** (e.g. Pixel, API 34+), sign in to the Play Store with a throwaway Google account, and install **BillEase**.
5. Install project dependencies:
   ```bash
   npm install
   ```

## Setup: iOS (macOS only)

1. Install **Xcode** and its command-line tools, plus Node.js 20+.
2. Install Appium and the iOS driver:
   ```bash
   npm install -g appium
   appium driver install xcuitest
   appium driver doctor xcuitest
   ```
3. Install BillEase on an iPhone simulator or a real iPhone (a real device needs signing for WebDriverAgent).
4. Set the device details:
   ```bash
   export IOS_BUNDLE_ID=<BillEase bundle id>   # find it with: xcrun simctl listapps booted
   export IOS_DEVICE_NAME="iPhone 16"
   export IOS_PLATFORM_VERSION=18.0
   export IOS_UDID=<device or simulator udid>  # optional for simulators
   ```
5. `npm install`

## Running the tests

Start Appium in its own terminal and leave it running:
```bash
appium
```

Then, in another terminal:

| Command | What it runs |
|---|---|
| `npm run test:android` | Default Android suite (excludes tests that call production) |
| `npm run test:android:prod` | Everything, including `@prod-request` tests |
| `npm run test:android:record` | Everything, and saves a screen recording per spec to `videos/` |
| `npm run test:ios` | Default iOS suite |
| `npm run test:ios:prod` | iOS including `@prod-request` tests |

Run one file: `npx wdio run config/wdio.android.conf.js --spec test/specs/login.spec.js`

Failure screenshots are saved to `screenshots/`.

## What is automated

35 automated checks covering 34 test cases (TC-SU-02 has an extra accessibility check). Full list with manual and automated results per platform: [docs/test-cases.xlsx](docs/test-cases.xlsx).

| Area | Automated cases |
|---|---|
| Onboarding | TC-ONB-01, 02, 03, 04 |
| Login | TC-LOG-03, 04, 05, 06, 07, 08, 09, 16, 17, 18, 19 |
| Forgot password | TC-FP-03, 04, 05, 06, 07, 09, 13, 14 |
| Sign up | TC-SU-02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 19 |

**Not automated, and why:**
- **Needs a staging test account** (the rules forbid real accounts and credentials): TC-LOG-01, 02, 10–15, 20–21, TC-FP-01, 02, 08, 10–12, TC-SU-01, 13–18, 20. Most of these are good automation candidates once a staging build and test accounts exist; the OTP/email cases also need a backend hook to read codes.
- **Needs a person to judge, or OS-level UI:** TC-SU-12 (which keyboard opens can't be read reliably) and TC-LOG-22 (password-manager autofill runs in system UI).

### Last Android run

Emulator `sdk_gphone64_x86_64`, Android 17, BillEase 4.73.2:

- **30 passed**, **3 failed: all three are known bugs** (TC-LOG-19, TC-FP-09, TC-SU-02 accessibility). These tests check the *expected* behaviour, so they fail until the bugs are fixed. That is intended: a regression suite should keep flagging an open bug.
- `@prod-request` tests (TC-FP-07, TC-FP-14): **passed** in a separate run.

## Test run recordings

- **Android:** [automated test run (Google Drive)](https://drive.google.com/file/d/1EFiW4Z1qWcDsfpLJFfd2KhXyhsj-zUju/view?usp=drive_link). One video per spec file (onboarding, Login, Forgot password, Sign up), recorded from the emulator with `npm run test:android:record`.
- **iOS:** not recorded. See [iOS: what could not be completed](#ios-what-could-not-be-completed-and-why).

## Design decisions

- **Safety guards for the production app.** `LoginPage.submit()` refuses to submit when both an identifier and a password are filled, and `SignUpPage.submit()` refuses to submit with consent ticked. A mistake in a test can't send credentials or create an account.
- **Production requests are opt-in.** TC-FP-07 and TC-FP-14 send a real password-reset lookup (for a made-up `example.com` address). They're tagged `@prod-request` and excluded by default to avoid rate limits and noise on the live backend.
- **Known bugs fail on purpose.** Tests marked `[known bug]` assert the expected behaviour.
- **A clean screen for every test.** Each test restarts the app. Appium's `clear()` is unreliable on this app's Compose text fields (the password field ends up holding literal `*` characters), so on Android text is set with `mobile: replaceElementValue`.
- **Android locators use the app's Compose test tags** (`btn_log_in`, `login_input_password`, ...), matched with `UiSelector().resourceId()` because they have no package prefix.
- **Onboarding swipe (TC-ONB-03)** swipes *back* and expects the previous slide, because the carousel auto-advances forward every ~3 s and a forward swipe couldn't be told apart from auto-advance.
- **Notification permission** is granted before each launch so the Android 13+ prompt never covers the app.
- **`strictSelectors` is off:** Compose screen transitions briefly keep two copies of the incoming screen in the element tree.

## iOS: what could not be completed, and why

**Not done:** running the suite on iOS, verifying the iOS locators, the iOS screen recording, and the manual iOS test run (all iOS cases are marked *Blocked*).

**Why:** this work was done on a Windows PC. Appium's iOS driver (XCUITest) needs macOS with Xcode, and there was no Mac, iPhone or iOS simulator available.

**What is ready for iOS:**
- `config/wdio.ios.conf.js` with XCUITest capabilities, set through env vars.
- Every page object has an iOS locator. These are **unverified**: they assume the app exposes the same test tags as accessibility identifiers, and fall back to visible labels. Expect to adjust some of them with Appium Inspector on the first Mac run.
- Platform-specific logic is already split out: the secure-field check for password masking, `mobile: swipe`, `autoAcceptAlerts` for system prompts, and skipping the Android-only cases (TC-FP-09 offline, TC-SU-02 accessibility attribute).

**Known iOS limitations once a Mac is available:**
- TC-ONB-01/03 reset the app with `mobile: clearApp`, which works on **simulators only**. On a real iPhone, reinstall the app instead.
- TC-FP-09 (offline) is skipped on iOS: Appium can't switch an iOS device or simulator offline. It stays a manual test there.

## AI assistance

This project was built with substantial help from Claude (Anthropic's AI assistant). Claude:
- drafted the test cases and did the first exploratory run on Android,
- mapped the app's screens and locators with Appium,
- wrote the automation framework, page objects and specs, and ran and debugged them on the Android emulator,
- wrote the first draft of this README.

My part:
- Verified the manual test case that was created by Claude by by re-running the tests in the mobile application in a separate mobile (OnePlus 5),
- Verified that all of the automation tests included is running as expected,
- Verified that all the bugs indicated are true and has test documents (images),
- Created the test case format for AI to fill out.

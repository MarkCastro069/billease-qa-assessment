# Bug report: BillEase Login, Forgot password and Sign up

## Test environment

| | Android | iOS |
|---|---|---|
| Device | Emulator `sdk_gphone64_x86_64` (Pixel-class, 1080×2400) | Not tested: no Mac, iPhone or simulator available |
| OS | Android 17 | — |
| App | BillEase **4.73.2** (build 1165411), production, from Google Play | — |
| Date | 15 Dec 2026 | — |

**Platform key:** ✅ reproduced · ⚠️ not verified (no device) · ❌ does not occur

No account was created and no sign-up was completed. Only made-up data was used (`example.com` emails, invalid numbers), and no password was submitted.

## Summary

| ID | Title | Severity | Android | iOS | Test case | Automated check |
|---|---|---|---|---|---|---|
| [BUG-01](#bug-01) | Forgot password gives no feedback when offline | Medium | ✅ | ⚠️ | TC-FP-09 | ✅ fails until fixed |
| [BUG-02](#bug-02) | Validation error stays after the field is corrected | Low | ✅ | ⚠️ | TC-LOG-19 | ✅ fails until fixed |
| [BUG-03](#bug-03) | Consent checkbox isn't exposed to screen readers as a checkbox | Low (accessibility) | ✅ | ⚠️ | TC-SU-02 | ✅ fails until fixed |
| [BUG-04](#bug-04) | Sign up Mobile field accepts letters and any length | Low | ✅ | ⚠️ | TC-SU-08, TC-SU-09 | Partly (see below) |
| [BUG-05](#bug-05) | Log in flags empty fields one at a time; Sign up flags all at once | Low | ✅ | ⚠️ | TC-LOG-06 | No |
| [BUG-06](#bug-06) | CANCEL on Account recovery goes to the landing screen, not Log in | Low | ✅ | ⚠️ | TC-FP-14 | No |

---

<a id="bug-01"></a>
## BUG-01: Forgot password gives no feedback when offline

| Severity | Platform | Test case |
|---|---|---|
| Medium | Android ✅ · iOS ⚠️ not verified | TC-FP-09 |

**Steps to reproduce**
1. Open the app and tap **Log in**, then **Forgot password?**
2. Enter `qa.dummy.offline@example.com`.
3. Turn on airplane mode (Wi-Fi and mobile data off).
4. Tap **Reset**.

**Expected:** A clear "no internet connection" message, with a way to retry once the connection is back.

**Actual:** A full-screen loading indicator flashes, then the form comes back unchanged with no message. The user can't tell whether the request was sent, failed, or is still in progress.

**Impact:** Users with a weak or no connection (common on mobile data) will likely tap Reset repeatedly or give up, thinking the feature is broken.

**Evidence:** [BUG-01-forgot-password-offline-no-message.png](bug-evidence/BUG-01-forgot-password-offline-no-message.png): airplane mode is on (status bar) and no message is shown after Reset.

**Notes:** Log in and Sign up probably have the same gap, but checking them offline needs a real submit (a password, or a valid mobile number), which the test rules don't allow. Worth checking on staging.

---

<a id="bug-02"></a>
## BUG-02: Validation error stays after the field is corrected

| Severity | Platform | Test case |
|---|---|---|
| Low | Android ✅ · iOS ⚠️ not verified | TC-LOG-19 |

**Steps to reproduce**
1. Open **Log in**.
2. Leave both fields empty and tap **Log in**. "This field is required" appears under Mobile/Email.
3. Type `qa.dummy@example.com` into Mobile/Email.

**Expected:** The error clears as soon as a value is typed, or when the user leaves the field.

**Actual:** The error stays under the now-filled field until **Log in** is tapped again.

**Also seen on:** the Password field on Log in. The Mobile field on Sign up was also recorded in the manual run (TC-LOG-19 notes).

**Impact:** The user sees an error on a field that's already fixed and may think their input is wrong.

**Evidence:** [BUG-02-error-stays-after-fix.png](bug-evidence/BUG-02-error-stays-after-fix.png): Mobile/Email holds a valid email but still shows "This field is required".

---

<a id="bug-03"></a>
## BUG-03: Consent checkbox isn't exposed to screen readers as a checkbox

| Severity | Platform | Test case |
|---|---|---|
| Low (accessibility) | Android ✅ · iOS ⚠️ not verified | TC-SU-02 |

**Steps to reproduce**
1. Open **Sign up**.
2. Inspect the consent checkbox with Appium Inspector, or move to it with TalkBack turned on.
3. Tap it to tick it, then inspect again.

**Expected:** The element has a checkbox role, a label (for example "I have read and consented…"), and a checked state that changes when tapped.

**Actual:** It's a plain `android.view.View` with `checkable=false` and no content description, so it reports no checked state at all. TalkBack can't announce what it is or whether it's ticked.

**Impact:** Screen-reader users can't tell whether they've given consent, on the screen where consent is legally required.

**Evidence:** [BUG-03-consent-checkbox.png](bug-evidence/BUG-03-consent-checkbox.png). The attributes (`checkable=false`, empty `content-desc`) were read from the element tree; the automated check `TC-SU-02 consent checkbox is exposed as a checkbox` fails on them.

**Note:** The element tree also contains two nested nodes tagged `checkBox` with the same bounds.

---

<a id="bug-04"></a>
## BUG-04: Sign up Mobile field accepts letters and any length

| Severity | Platform | Test case |
|---|---|---|
| Low | Android ✅ · iOS ⚠️ not verified | TC-SU-08, TC-SU-09 |

**Steps to reproduce**
1. Open **Sign up**.
2. Enter `9171234567890123` (16 digits) in **Mobile**.
3. Clear the field and paste `09abc` (or type it with a hardware keyboard).

**Expected:** The field accepts only digits (and a leading `+`) and stops at the longest valid PH number length.

**Actual:** All 16 digits are accepted, and so are letters. A number pad opens on tap, but pasted or hardware-keyboard letters go in. The input is only rejected on submit ("Invalid number").

**Impact:** Low, because submit validation catches it, but the user only learns about the mistake after tapping Sign up.

**Evidence:**
- [BUG-04a-mobile-16-digits.png](bug-evidence/BUG-04a-mobile-16-digits.png): 16 digits accepted.
- [BUG-04b-mobile-letters.png](bug-evidence/BUG-04b-mobile-letters.png): `09abc` accepted.

**Automated check:** TC-SU-08 and TC-SU-09 check that submitting is blocked (passes). Nothing automated checks the input restriction itself.

---

<a id="bug-05"></a>
## BUG-05: Log in flags empty fields one at a time; Sign up flags all at once

| Severity | Platform | Test case |
|---|---|---|
| Low (UX consistency) | Android ✅ · iOS ⚠️ not verified | TC-LOG-06 |

**Steps to reproduce**
1. Open **Log in**, leave both fields empty, and tap **Log in**.
2. Open **Sign up**, leave everything empty, and tap **Sign up**.

**Expected:** Both forms behave the same way: every empty required field is flagged on submit.

**Actual:** Log in flags only Mobile/Email. Password is flagged only after Mobile/Email is filled and Log in is tapped again. Sign up flags all three at once (Mobile, Email, consent).

**Impact:** It takes the user an extra round to find every problem on Log in, and the two forms feel inconsistent.

**Evidence:**
- [BUG-05-login-one-error-at-a-time.png](bug-evidence/BUG-05-login-one-error-at-a-time.png): Log in, only one error.
- [BUG-05-signup-all-errors-at-once.png](bug-evidence/BUG-05-signup-all-errors-at-once.png): Sign up, all errors.

---

<a id="bug-06"></a>
## BUG-06: CANCEL on Account recovery goes to the landing screen, not Log in

| Severity | Platform | Test case |
|---|---|---|
| Low | Android ✅ · iOS ⚠️ not verified | TC-FP-14 |

**Steps to reproduce**
1. Open **Log in**, then **Forgot password?**
2. Enter `qa.dummy.unregistered@example.com` and tap **Reset**. The **Account recovery** screen opens.
3. Tap **CANCEL**.

**Expected:** The user goes back to Log in (or Forgot password), where they started.

**Actual:** The user lands on the landing screen (installment calculator) and has to tap Log in again.

**Impact:** Minor, but the user loses their place in the flow.

**Evidence:** [BUG-06-account-recovery-cancel.png](bug-evidence/BUG-06-account-recovery-cancel.png) shows the Account recovery screen with CANCEL. The tap and the landing screen are in the Forgot password test recording (TC-FP-14).

**Note:** Reproducing this sends a password-reset lookup to production, so it was done only with a made-up `example.com` address.

---

## Testability notes for the development team

These aren't user-facing bugs, but fixing them would make the app easier to automate:

- **Error messages have no test tags.** Tests find them by their text, so any copy change breaks the tests. Tags like `login_error_identifier` would help.
- **The Privacy Policy and Terms links aren't separate elements.** They're spans inside one text node, so tests tap them by position, which can break on other screen sizes. This may also affect how screen readers reach the links and is worth checking with TalkBack.
- **The carousel has no test tags,** and its page dots aren't exposed at all.
- **The text fields don't respond to Appium's clear command.** On the Compose fields, Appium's `clear()` doesn't empty them reliably (the password field ended up holding literal `*` characters), so the tests set text a different way. This is likely how Appium and Compose interact, not an app bug.

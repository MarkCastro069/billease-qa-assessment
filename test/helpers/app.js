import { $, driver } from '@wdio/globals';
import OnboardingPage from '../../pages/OnboardingPage.js';
import LandingPage from '../../pages/LandingPage.js';

export const appId = () => (driver.isAndroid ? 'ph.billeasev2.mobile' : process.env.IOS_BUNDLE_ID);

/**
 * Android 13+ asks for notification permission at launch, and asks again on later
 * launches if it was declined. Granting it up front keeps the prompt out of every test.
 */
export async function grantNotificationPermission() {
    if (!driver.isAndroid) return;
    await driver.execute('mobile: changePermissions', {
        permissions: ['android.permission.POST_NOTIFICATIONS'],
        appPackage: appId(),
        action: 'grant',
    });
}

/** Kill and relaunch the app. Clears any screen state left by the previous test. */
export async function restartApp() {
    await driver.terminateApp(appId());
    await grantNotificationPermission();
    await driver.activateApp(appId());
}

/**
 * Wipe app data so it starts like a fresh install (shows the onboarding carousel).
 * iOS: `mobile: clearApp` only works on simulators.
 */
export async function resetAppData() {
    await driver.terminateApp(appId());
    if (driver.isAndroid) {
        await driver.execute('mobile: clearApp', { appId: appId() });
        await grantNotificationPermission();
    } else {
        await driver.execute('mobile: clearApp', { bundleId: appId() });
    }
    await driver.activateApp(appId());
    await dismissNotificationPrompt();
}

/** Fallback: decline the notification prompt if it still shows. */
export async function dismissNotificationPrompt() {
    if (!driver.isAndroid) return; // iOS: handled by the autoAcceptAlerts capability
    const deny = await $(
        'android=new UiSelector().resourceId("com.android.permissioncontroller:id/permission_deny_button")'
    );
    try {
        await deny.waitForDisplayed({ timeout: 3000 });
        await deny.click();
    } catch {
        /* no prompt */
    }
}

/** Restart the app and make sure it is on the landing screen (skipping onboarding if shown). */
export async function openLanding() {
    await restartApp();
    await dismissNotificationPrompt();
    // Wait for whichever screen the app opens on
    await driver.waitUntil(
        async () => (await LandingPage.isOpen(500)) || (await OnboardingPage.isOpen(500)),
        { timeout: 30000, interval: 500, timeoutMsg: 'App did not open on landing or onboarding' }
    );
    if (await OnboardingPage.isOpen(500)) {
        await OnboardingPage.tapGetStarted();
    }
    await LandingPage.waitForOpen();
}

/** Android only: cut all connectivity (airplane mode, Wi-Fi and data off). */
export async function goOffline() {
    await driver.execute('mobile: setConnectivity', { wifi: false, data: false, airplaneMode: true });
}

export async function goOnline() {
    await driver.execute('mobile: setConnectivity', { wifi: true, data: true, airplaneMode: false });
}

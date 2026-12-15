import { config as shared } from './wdio.shared.conf.js';

export const config = {
    ...shared,
    capabilities: [
        {
            platformName: 'Android',
            'appium:automationName': 'UiAutomator2',
            'appium:udid': process.env.ANDROID_UDID || 'emulator-5554',
            'appium:appPackage': 'ph.billeasev2.mobile',
            'appium:appActivity': '.DefaultAppAlias',
            // App is installed from the Play Store, so don't reinstall or clear it
            'appium:noReset': true,
            'appium:autoGrantPermissions': true,
            'appium:newCommandTimeout': 240,
        },
    ],
};

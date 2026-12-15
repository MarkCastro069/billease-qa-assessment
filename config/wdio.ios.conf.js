import { config as shared } from './wdio.shared.conf.js';

// Requires macOS + Xcode + `appium driver install xcuitest`.
// Find the bundle id on the Mac with: xcrun simctl listapps booted  (or ideviceinstaller -l for a real device)
export const config = {
    ...shared,
    capabilities: [
        {
            platformName: 'iOS',
            'appium:automationName': 'XCUITest',
            'appium:deviceName': process.env.IOS_DEVICE_NAME || 'iPhone 16',
            'appium:platformVersion': process.env.IOS_PLATFORM_VERSION,
            'appium:udid': process.env.IOS_UDID,
            'appium:bundleId': process.env.IOS_BUNDLE_ID,
            'appium:noReset': true,
            'appium:autoAcceptAlerts': true,
            'appium:newCommandTimeout': 240,
        },
    ],
};

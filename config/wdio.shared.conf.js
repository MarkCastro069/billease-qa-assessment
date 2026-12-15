import fs from 'node:fs';
import path from 'node:path';

// Settings shared by the Android and iOS configs.
// Appium must already be running (run `appium` in a separate terminal).

// Tests tagged @prod-request send a real request to the production backend
// (e.g. a password-reset lookup). They only run when RUN_PROD_REQUESTS=1.
const runProdRequests = process.env.RUN_PROD_REQUESTS === '1';
// RECORD=1 saves a screen recording of each spec file to ./videos
const record = process.env.RECORD === '1';

const outDir = (name) => {
    const dir = path.resolve(name);
    fs.mkdirSync(dir, { recursive: true });
    return dir;
};
const safeName = (s) => s.replace(/[^a-z0-9-]+/gi, '_').slice(0, 120);

export const config = {
    runner: 'local',
    hostname: process.env.APPIUM_HOST || '127.0.0.1',
    port: Number(process.env.APPIUM_PORT || 4723),
    path: '/',

    specs: [
        '../test/specs/onboarding.spec.js',
        '../test/specs/login.spec.js',
        '../test/specs/forgotPassword.spec.js',
        '../test/specs/signUp.spec.js',
    ],
    maxInstances: 1,

    // The app uses Compose screen transitions that briefly keep two copies of the
    // incoming screen in the element tree, so a unique tag can match twice for a moment.
    // With strict selectors on, that throws; with it off, the first match is used.
    strictSelectors: false,

    logLevel: 'warn',
    bail: 0,
    waitforTimeout: 15000,
    connectionRetryTimeout: 180000,
    connectionRetryCount: 2,

    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 180000,
        ...(runProdRequests ? {} : { grep: '@prod-request', invert: true }),
    },

    beforeSuite: async function (suite) {
        if (record && !suite.parent) await driver.startRecordingScreen({ timeLimit: 1800 });
    },

    afterSuite: async function (suite) {
        if (record && !suite.parent) {
            const video = await driver.stopRecordingScreen();
            const platform = driver.isAndroid ? 'android' : 'ios';
            const file = path.join(outDir('videos'), `${platform}-${safeName(suite.title)}.mp4`);
            fs.writeFileSync(file, video, 'base64');
        }
    },

    afterTest: async function (test, context, { passed }) {
        if (!passed) {
            const platform = driver.isAndroid ? 'android' : 'ios';
            await driver.saveScreenshot(path.join(outDir('screenshots'), `${platform}-${safeName(test.title)}.png`));
        }
    },
};

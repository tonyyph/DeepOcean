#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const appJsonPath = path.join(root, "app.json");
const audioManagerPath = path.join(
  root,
  "src",
  "core",
  "audio",
  "AmbientAudioManager.ts"
);
const diveAudioHookPath = path.join(
  root,
  "src",
  "features",
  "audio",
  "useDiveAudio.ts"
);

const failures = [];

function fail(message) {
  failures.push(message);
}

function readText(file) {
  return fs.readFileSync(file, "utf8");
}

const appJson = JSON.parse(readText(appJsonPath));
const expo = appJson.expo ?? {};
const plugins = expo.plugins ?? [];
const pluginNames = plugins.map((plugin) =>
  Array.isArray(plugin) ? plugin[0] : plugin
);
const completionSound = expo.extra?.diveNotifications?.completionSound;
const completionAssetPath =
  typeof completionSound === "string"
    ? `./assets/audio/${completionSound}`
    : null;
const audioPath = completionAssetPath
  ? path.join(root, completionAssetPath)
  : null;

if (!completionAssetPath || !audioPath) {
  fail("extra.diveNotifications.completionSound must name a bundled file.");
} else if (!fs.existsSync(audioPath)) {
  fail(`Missing bundled audio asset: ${completionAssetPath}`);
} else if (fs.statSync(audioPath).size <= 0) {
  fail(`Bundled audio asset is empty: ${completionAssetPath}`);
}

if (!pluginNames.includes("expo-audio")) {
  fail("app.json must include the expo-audio config plugin.");
}
if (!pluginNames.includes("./plugins/with-foreground-audio-only")) {
  fail("app.json must include the foreground-only audio cleanup plugin.");
}

const audioPlugin = plugins.find(
  (plugin) => Array.isArray(plugin) && plugin[0] === "expo-audio"
);
const audioPluginOptions = Array.isArray(audioPlugin) ? audioPlugin[1] : {};
if (audioPluginOptions?.enableBackgroundPlayback !== false) {
  fail("expo-audio must keep background playback disabled.");
}

const backgroundModes = expo.ios?.infoPlist?.UIBackgroundModes ?? [];
if (backgroundModes.includes("audio")) {
  fail("ios.infoPlist.UIBackgroundModes must not include audio.");
}

const notificationPlugin = plugins.find(
  (plugin) => Array.isArray(plugin) && plugin[0] === "expo-notifications"
);
const notificationOptions = Array.isArray(notificationPlugin)
  ? notificationPlugin[1]
  : {};
const notificationSounds = notificationOptions?.sounds ?? [];
if (
  completionAssetPath &&
  !notificationSounds.includes(completionAssetPath)
) {
  fail(`expo-notifications sounds must include ${completionAssetPath}.`);
}

const audioManager = readText(audioManagerPath);
const completionRequire = completionSound
  ? `require("@assets/audio/${completionSound}")`
  : null;
if (completionRequire && audioManager.includes(completionRequire)) {
  fail(
    "AmbientAudioManager must not use the completion cue as an ambient loop."
  );
}

const diveAudioHook = readText(diveAudioHookPath);
if (completionRequire && !diveAudioHook.includes(completionRequire)) {
  fail("useDiveAudio must statically require the configured completion cue.");
}
if (!diveAudioHook.includes("player.loop = false")) {
  fail("The completion player must explicitly disable looping.");
}
if (!diveAudioHook.includes("shouldPlayInBackground: false")) {
  fail("Dive audio sessions must remain foreground-only.");
}

if (failures.length > 0) {
  console.error("Audio asset verification failed:");
  for (const message of failures) {
    console.error(`- ${message}`);
  }
  process.exit(1);
}

console.log("Audio asset verification passed.");

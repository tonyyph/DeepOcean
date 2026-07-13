const { withInfoPlist } = require("expo/config-plugins");

function removeBackgroundAudioMode(infoPlist) {
  if (!Array.isArray(infoPlist.UIBackgroundModes)) {
    return infoPlist;
  }

  const modes = infoPlist.UIBackgroundModes.filter((mode) => mode !== "audio");
  if (modes.length > 0) {
    infoPlist.UIBackgroundModes = modes;
    return infoPlist;
  }

  delete infoPlist.UIBackgroundModes;
  return infoPlist;
}

module.exports = function withForegroundAudioOnly(config) {
  return withInfoPlist(config, (modConfig) => {
    modConfig.modResults = removeBackgroundAudioMode(modConfig.modResults);
    return modConfig;
  });
};

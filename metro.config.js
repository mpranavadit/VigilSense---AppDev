const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Reduce watched paths to avoid "too many open files" error
config.watchFolders = [__dirname];

// FIX: Do NOT block node_modules, otherwise Expo packages cannot be resolved!
if (config.resolver.blockList) {
  config.resolver.blockList = [/\.expo|\.git/];
} else if (config.resolver.blacklistRE) {
  config.resolver.blacklistRE = /\.expo|\.git/;
}

module.exports = config;
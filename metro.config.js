const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const projectRootEntry = path.join(__dirname, 'index.js');

const SINGLETON_PACKAGES = [
  'react',
  'react-native',
  'react-native-safe-area-context',
  'react-native-screens',
];

function isSingletonModule(moduleName) {
  return SINGLETON_PACKAGES.some(
    pkg => moduleName === pkg || moduleName.startsWith(`${pkg}/`),
  );
}

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    resolveRequest: (context, moduleName, platform) => {
      if (
        isSingletonModule(moduleName) &&
        context.originModulePath.includes('node_modules')
      ) {
        return context.resolveRequest(
          { ...context, originModulePath: projectRootEntry },
          moduleName,
          platform,
        );
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);

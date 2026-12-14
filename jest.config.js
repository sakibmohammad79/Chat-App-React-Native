module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(.pnpm/[^/]+/node_modules/)?(react-native|@react-native|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-keychain|react-native-image-picker|react-redux|@reduxjs/toolkit|immer)/)',
  ],
};

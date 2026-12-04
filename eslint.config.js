const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    files: ['firebase-config.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
]);

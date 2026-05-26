/* eslint-disable */
const js = require('@eslint/js');


/**
 * Minimal ESLint config for this project.
 * Keeps checks lightweight to avoid breaking existing code.
 */
module.exports = [
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      // React Native / Expo patterns (imports may be handled differently)
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
];


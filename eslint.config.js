import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite(),
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // New in eslint-plugin-react-hooks 7. The data-loading effects were written
      // before it existed; they stay visible as warnings until they are reworked.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
  {
    // Tooling config and unit tests run in Node, not in the browser.
    files: ['*.config.js', '**/*.test.js'],
    languageOptions: { globals: globals.node },
  },
])

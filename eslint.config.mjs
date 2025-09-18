import globals from 'globals'
import tseslint from 'typescript-eslint'
import eslint from '@eslint/js'
import eslintPlugin from '@typescript-eslint/eslint-plugin'
import eslintParser from '@typescript-eslint/parser'

export default [
  { files: ['**/*.{js,mjs,cjs,ts}'] },
  { languageOptions: { globals: globals.browser } },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...tseslint.configs.stylistic,
  {
    languageOptions: {
      parser: eslintParser
    },
    plugins: {
      '@typescript-eslint': eslintPlugin,
    },
    rules: {
      indent: ['error', 2],
      quotes: ['error', 'single'],
      semi: ['off'],
      'no-trailing-spaces': 'error',
      'eol-last': ['error', 'always'],
      'comma-dangle': ['error', 'only-multiline'],
      'object-curly-spacing': ['error', 'always'],
      '@typescript-eslint/explicit-function-return-type': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { vars: 'all', args: 'none', ignoreRestSiblings: true }
      ],
      'no-empty-pattern': ['error', { 'allowObjectPatternsAsParameters': true }],
      'no-unused-private-class-members': 'off'
    }
  },
  // {
  //     files: ['**/*.spec.ts'],
  //     rules: {
  //         indent: ['error', 2]
  //     }
  // }
]

import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs['flat/recommended'],
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],

    languageOptions: {
      parserOptions: {
        parser: ts.parser,
      },
    },

    rules: {
      'no-undef': 'off',
    },
  },
  {
    files: [
      'src/lib/sections/components/markdown/InlineMarkdown.svelte',
      'src/lib/sections/components/markdown/MarkdownText.svelte',
      'src/lib/sections/layout/TraktPage.svelte',
      'src/lib/sections/settings/_internal/GenreCard.svelte',
      'src/routes/_design_system/_internal/table/FormatSection.svelte',
    ],

    rules: {
      'svelte/no-at-html-tags': 'off',
    },
  },
  {
    ignores: [
      'build/',
      '.svelte-kit/',
      'dist/',
      'node_modules/',
      'src/lib/paraglide/',
    ],
  },
  {
    rules: {
      'svelte/no-navigation-without-resolve': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  {
    files: ['src/**'],
    ignores: ['src/lib/utils/markdown/**'],

    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'marked',
              importNames: ['Marked', 'marked', 'parse', 'parseInline'],
              message:
                'Raw marked output is not XSS safe. Use createSafeMarked from $lib/utils/markdown/createSafeMarked.ts instead.',
            },
          ],
        },
      ],
    },
  },
);

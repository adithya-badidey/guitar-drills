import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

// The dependency rules of design Section 4.3, enforced on every push.
const forbid = (...groups) => ['error', { patterns: groups }];
const layer = (name, message) => ({ regex: `(^|/)${name}(/|$)`, message });

const browserGlobals = [
  'window',
  'document',
  'localStorage',
  'AudioContext',
  'navigator',
  'performance',
].map((name) => ({
  name,
  message: 'The core never touches the browser (QR-8). Ask for it to be passed in.',
}));

export default ts.config(
  { ignores: ['**/dist/', '**/coverage/', '**/playwright-report/', '**/test-results/', 'docs/'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs['flat/recommended'],
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node, __APP_VERSION__: 'readonly' },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: ts.parser, extraFileExtensions: ['.svelte'] } },
  },
  {
    files: ['packages/**'],
    rules: {
      'no-restricted-imports': forbid(layer('apps', 'Packages never depend on an app.')),
    },
  },
  {
    files: ['apps/drills/src/core/**'],
    rules: { 'no-restricted-globals': ['error', ...browserGlobals] },
  },
  {
    files: ['apps/drills/src/core/theory/**'],
    rules: {
      'no-restricted-imports': forbid(
        layer('(model|events|controller)', 'theory depends on nothing.'),
        layer('(plugins|platform|shell)', 'The core never depends on outer rings.'),
      ),
    },
  },
  {
    files: ['apps/drills/src/core/model/**'],
    rules: {
      'no-restricted-imports': forbid(
        layer('(events|controller)', 'model depends only on theory.'),
        layer('(plugins|platform|shell)', 'The core never depends on outer rings.'),
      ),
    },
  },
  {
    files: ['apps/drills/src/core/events/**'],
    rules: {
      'no-restricted-imports': forbid(
        layer('controller', 'events depends only on model and theory.'),
        layer('(plugins|platform|shell)', 'The core never depends on outer rings.'),
      ),
    },
  },
  {
    files: ['apps/drills/src/core/controller/**'],
    rules: {
      'no-restricted-imports': forbid(
        layer(
          '(plugins|platform|shell)',
          'The controller is given plug-ins; it never imports them.',
        ),
      ),
    },
  },
  {
    files: ['apps/drills/src/plugins/**'],
    rules: {
      'no-restricted-imports': forbid(
        { regex: '^\\.\\./(\\.\\./)?[^./]', message: 'Plug-ins never import other plug-ins.' },
        layer('shell', 'Nothing depends on the shell.'),
      ),
    },
  },
  {
    files: [
      'apps/drills/src/plugins/modules/**',
      'apps/drills/src/plugins/curricula/**',
      'apps/drills/src/plugins/instruments/**',
    ],
    rules: {
      'no-restricted-imports': forbid(
        { regex: '^\\.\\./(\\.\\./)?[^./]', message: 'Plug-ins never import other plug-ins.' },
        layer('shell', 'Nothing depends on the shell.'),
        layer('controller', 'Only controls talk to the controller; modules only listen (D-1).'),
      ),
    },
  },
  {
    files: ['apps/drills/src/platform/**'],
    rules: {
      'no-restricted-imports': forbid(
        layer(
          '(controller|plugins|shell)',
          'platform depends only on browser APIs and core types.',
        ),
      ),
    },
  },
);

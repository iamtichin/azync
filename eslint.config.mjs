import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/.tmp/**',
      '**/dist/**',
      '**/node_modules/**',
      'apps/mobile/**',
      'ci-artifacts/**',
      'poc-results/**',
      'Azync_Final_Handoff/**',
      'packages/database/drizzle/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: [
      'apps/api/src/**/*.ts',
      'apps/worker/src/**/*.ts',
      'packages/contracts/src/**/*.ts',
      'packages/database/src/**/*.ts',
      'packages/security/src/**/*.ts',
      'packages/observability/src/**/*.ts',
      'packages/browser-sandbox/src/**/*.ts',
      'packages/cv-renderer/src/**/*.ts',
      'packages/job-discovery/src/**/*.ts',
      'packages/jobs/src/**/*.ts',
      'packages/ai-runtime/src/**/*.ts',
      'evals/**/*.ts',
      'tests/**/*.ts',
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'no-console': 'off',
    },
  },
  {
    files: [
      'apps/api/smoke-built.mjs',
      'infra/scripts/**/*.mjs',
      'tools/**/*.mjs',
      'scripts/**/*.mjs',
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
);

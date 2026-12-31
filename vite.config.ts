import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: {
    embeddedLanguageFormatting: 'off',
    ignorePatterns: [
      '.claude/skills',
      'apps/server/scripts/questions-pt.json',
      // Written by the bank scripts with `JSON.stringify(rows, null, 2)`, never by hand.
      'apps/server/src/infrastructure/**/*.json',
      'apps/game/src/features/credits/picture-credits.json',
      // Biome never formatted HTML, and tests read the shell's tags one a line.
      '**/*.html',
      '**/*.svg',
      'pnpm-lock.yaml'
    ],
    jsxSingleQuote: true,
    printWidth: 80,
    semi: false,
    singleQuote: true,
    sortImports: {
      customGroups: [
        {
          elementNamePattern: ['@melee/protocol/**'],
          groupName: 'protocol'
        },
        {
          elementNamePattern: ['@melee/core/**'],
          groupName: 'core'
        }
      ],
      groups: [
        'builtin',
        'external',
        'protocol',
        'core',
        'internal',
        ['parent', 'sibling', 'index'],
        'side_effect_style'
      ],
      internalPattern: ['@/'],
      newlinesBetween: true
    },
    sortPackageJson: { sortScripts: true },
    trailingComma: 'none'
  },
  lint: {
    categories: {
      correctness: 'error'
    },
    ignorePatterns: [
      '.claude/skills',
      'apps/server/scripts/questions-pt.json',
      'apps/server/src/infrastructure/questions/question-bank.json'
    ],
    jsPlugins: ['./scripts/lint/sorted-attributes.ts'],
    options: {
      typeAware: true,
      typeCheck: false
    },
    overrides: [
      {
        files: ['**/infrastructure/clock.ts', '**/infrastructure/dates.ts'],
        rules: {
          'no-restricted-globals': 'off'
        }
      },
      {
        // Rows whose place is their identity: nothing else tells them apart.
        files: [
          '**/admin/round-sheet.tsx',
          '**/admin/table-settings.tsx',
          '**/host/own-lines-editor.tsx'
        ],
        rules: {
          'react/no-array-index-key': 'off'
        }
      }
    ],
    plugins: [
      'typescript',
      'react',
      'unicorn',
      'jsx-a11y',
      'oxc',
      'import',
      'vitest'
    ],
    // Correctness, minus what Biome never enforced here and the code was not written
    // to, plus what it did: `@adrienlcp/biome-config` is the list to keep up with.
    rules: {
      'array-callback-return': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'jsx-a11y/control-has-associated-label': 'off',
      'jsx-a11y/no-autofocus': 'off',
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
      'jsx-a11y/prefer-tag-over-role': 'off',
      'melee/sorted-attributes': 'error',
      'no-case-declarations': 'error',
      'no-console': [
        'error',
        {
          allow: ['debug', 'error', 'info', 'table', 'warn']
        }
      ],
      'no-restricted-globals': [
        'error',
        {
          message:
            'Read the time through infrastructure/clock.ts, parse or build a Date through infrastructure/dates.ts.',
          name: 'Date'
        }
      ],
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          varsIgnorePattern: '^_'
        }
      ],
      'no-var': 'error',
      'prefer-const': 'error',
      'react/immutability': 'off',
      'react/no-array-index-key': 'error',
      'react/set-state-in-effect': 'off',
      'sort-keys': ['error', 'asc', { caseSensitive: false, natural: true }],
      'typescript/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': true,
          'ts-ignore': true
        }
      ],
      'typescript/no-base-to-string': 'off',
      'typescript/no-duplicate-type-constituents': 'off',
      'typescript/no-empty-object-type': 'error',
      'typescript/no-explicit-any': 'error',
      'typescript/no-floating-promises': 'error',
      'typescript/no-misused-spread': 'off',
      'typescript/no-non-null-assertion': 'error',
      'typescript/no-redundant-type-constituents': 'off',
      'typescript/no-unsafe-function-type': 'error',
      'typescript/no-unsafe-type-assertion': 'error',
      'typescript/require-array-sort-compare': 'off',
      'typescript/restrict-template-expressions': 'off',
      'unicorn/no-abusive-eslint-disable': 'error',
      // `ambient-player` copies the list it walks because the walk adds to it.
      'unicorn/no-useless-spread': 'off',
      'unicorn/prefer-node-protocol': 'error',
      'vitest/expect-expect': 'off',
      'vitest/no-conditional-expect': 'off',
      'vitest/require-mock-type-parameters': 'off',
      'vitest/require-to-throw-message': 'off',
      'vitest/valid-expect': 'off'
    }
  },
  test: {
    coverage: {
      exclude: ['**/*.test.ts', '**/__tests__/**'],
      include: ['apps/server/src/**/*.ts', 'packages/*/src/**/*.ts'],
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary']
    },
    projects: [
      'apps/game/vitest.config.ts',
      'apps/server/vitest.config.ts',
      'packages/core/vitest.config.ts',
      'packages/protocol/vitest.config.ts'
    ]
  }
})

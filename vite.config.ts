import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: {
    printWidth: 80,
    singleQuote: true,
    jsxSingleQuote: true,
    semi: false,
    trailingComma: 'none',
    embeddedLanguageFormatting: 'off',
    sortPackageJson: true,
    sortImports: {
      groups: [
        'builtin',
        'external',
        'protocol',
        'core',
        'internal',
        ['parent', 'sibling', 'index'],
        'side_effect_style'
      ],
      customGroups: [
        {
          groupName: 'protocol',
          elementNamePattern: ['@melee/protocol/**']
        },
        {
          groupName: 'core',
          elementNamePattern: ['@melee/core/**']
        }
      ],
      internalPattern: ['@/'],
      newlinesBetween: true
    },
    ignorePatterns: [
      '.claude/skills',
      'apps/game/public/design',
      'apps/server/scripts/questions-pt.json',
      // Written by the bank scripts with `JSON.stringify(rows, null, 2)`, never by hand.
      'apps/server/src/infrastructure/**/*.json',
      'apps/game/src/features/credits/picture-credits.json',
      // Biome never formatted HTML, and tests read the shell's tags one a line.
      '**/*.html',
      '**/*.svg',
      'pnpm-lock.yaml'
    ]
  },
  lint: {
    plugins: [
      'typescript',
      'react',
      'unicorn',
      'jsx-a11y',
      'oxc',
      'import',
      'vitest'
    ],
    categories: {
      correctness: 'error'
    },
    options: {
      typeAware: true,
      typeCheck: false
    },
    ignorePatterns: [
      '.claude/skills',
      'apps/game/public/design',
      'apps/server/scripts/questions-pt.json',
      'apps/server/src/infrastructure/questions/question-bank.json'
    ],
    // Correctness, minus what Biome never enforced here and the code was not written to.
    rules: {
      'jsx-a11y/control-has-associated-label': 'off',
      'jsx-a11y/no-autofocus': 'off',
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
      'jsx-a11y/prefer-tag-over-role': 'off',
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true
        }
      ],
      'react/immutability': 'off',
      'react/set-state-in-effect': 'off',
      'typescript/no-base-to-string': 'off',
      'typescript/no-duplicate-type-constituents': 'off',
      'typescript/no-misused-spread': 'off',
      'typescript/no-redundant-type-constituents': 'off',
      'typescript/require-array-sort-compare': 'off',
      'typescript/restrict-template-expressions': 'off',
      // `ambient-player` copies the list it walks because the walk adds to it.
      'unicorn/no-useless-spread': 'off',
      'vitest/expect-expect': 'off',
      'vitest/no-conditional-expect': 'off',
      'vitest/require-mock-type-parameters': 'off',
      'vitest/require-to-throw-message': 'off',
      'vitest/valid-expect': 'off',
      'no-console': [
        'error',
        {
          allow: ['debug', 'error', 'info', 'warn']
        }
      ],
      'no-restricted-globals': [
        'error',
        {
          name: 'Date',
          message:
            'Read the time through infrastructure/clock.ts, parse or build a Date through infrastructure/dates.ts.'
        }
      ],
      'typescript/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': true,
          'ts-ignore': true
        }
      ],
      'typescript/no-floating-promises': 'error',
      'typescript/no-non-null-assertion': 'error',
      'typescript/no-unsafe-type-assertion': 'error',
      'unicorn/no-abusive-eslint-disable': 'error'
    },
    overrides: [
      {
        files: ['**/infrastructure/clock.ts', '**/infrastructure/dates.ts'],
        rules: {
          'no-restricted-globals': 'off'
        }
      }
    ]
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

import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';
import { defineConfig, globalIgnores } from 'eslint/config';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'styleguide/build/**',
    'styleguide.config.js',
    'src/nebula-library/**',
  ]),
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            // Enforce shorter path alias '@nebula-library/*' instead of '@/nebula-library/*'
            {
              group: ['@/nebula-library', '@/nebula-library/*'],
              message:
                "Please use the shorter path alias '@nebula-library/*' instead of '@/nebula-library/*'.",
            },
            // Disallow relative paths that move up multiple levels
            {
              group: ['../../*'],
              message:
                'Please use an absolute path reference instead of a relative path that moves up multiple levels.',
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;

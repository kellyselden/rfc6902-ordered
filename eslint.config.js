import {
  defineConfig,
} from 'eslint/config';

import config from '@kellyselden/eslint-config';

export default defineConfig([
  config,

  {
    rules: {
      'mocha/no-nested-tests': 'off',
    },
  },
]);

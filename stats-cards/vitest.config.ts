import codspeedPlugin from '@codspeed/vitest-plugin';
import {defineConfig} from 'vitest/config';

export default defineConfig({
  plugins: [codspeedPlugin()],
  // Compile JSX for React's production runtime (see `env` below).
  oxc: {jsx: {development: false}},
  test: {
    include: ['bench/**/*.bench.{ts,tsx}'],
    // Use React's production build, as in the rendered GIFs; the development
    // build adds checks and SSR warnings that would dominate the measurements.
    env: {NODE_ENV: 'production'},
  },
});

import {describe, expect, test} from 'vitest';
import {buildProps, computeTokensT, countModels, parseUsersM} from '../scripts/stats.mjs';
import {find, homepage, providers, rankings} from './fixtures';

describe('stats', () => {
  test('process OpenRouter responses', async ({bench}) => {
    // Sanity check so the benchmarks measure the real code path, not a fallback.
    const props = buildProps({find, providers, rankings, homepage});
    expect(props.users.value).toBe(10);
    expect(props.tokens.value).toBe(25);

    await bench.compare(
      bench('buildProps', () => {
        buildProps({find, providers, rankings, homepage});
      }),
      bench('countModels', () => {
        countModels(find);
      }),
      bench('computeTokensT', () => {
        computeTokensT(rankings);
      }),
      bench('parseUsersM', () => {
        parseUsersM(homepage);
      })
    );
  });
});

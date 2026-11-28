// Deterministic stand-ins for the OpenRouter responses, sized like the live
// data (hundreds of models with :variant slugs, ~90 providers, several date
// buckets of rankings, and a large homepage HTML document).

const MODEL_COUNT = 600;
const PROVIDER_COUNT = 90;
const RANKING_DATES = ['2026-08-01', '2026-09-01', '2026-10-01', '2026-11-01'];

export const find = {
  data: {
    models: Array.from({length: MODEL_COUNT}, (_, i) => {
      const variant = i % 5 === 0 ? ':free' : i % 7 === 0 ? ':extended' : '';
      return {
        slug: `vendor-${i % 40}/model-${Math.floor(i / 2)}${variant}`,
        // A few inactive models have no endpoint.
        endpoint: i % 11 === 0 ? null : {id: `ep-${i}`},
      };
    }),
  },
};

export const providers = {
  data: Array.from({length: PROVIDER_COUNT}, (_, i) => ({slug: `provider-${i}`})),
};

export const rankings = {
  data: RANKING_DATES.flatMap((date) =>
    Array.from({length: 500}, (_, i) => ({
      date,
      model_permaslug: `vendor-${i % 40}/model-${i}`,
      total_prompt_tokens: 1e9 * ((i % 97) + 1),
      total_completion_tokens: i % 13 === 0 ? undefined : 1e8 * ((i % 31) + 1),
    }))
  ),
};

// The stats section sits after a large block of unrelated markup, as on the
// real homepage, so the regex has to scan most of the document.
export const homepage =
  '<!DOCTYPE html><html><head><title>OpenRouter</title></head><body>' +
  Array.from(
    {length: 2000},
    (_, i) => `<div class="card"><p class="text-sm">Item ${i}</p><p>${i}M tokens</p></div>`
  ).join('') +
  '<section><p class="stat">10M+</p> <p class="label">Global Users</p></section></body></html>';

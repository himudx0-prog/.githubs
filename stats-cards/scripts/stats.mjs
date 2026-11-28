// Pure helpers that turn the raw OpenRouter responses into card values.
// Kept free of I/O so they can be benchmarked and tested in isolation.

// Count only active root models: an active model has a non-null endpoint,
// and :variant slugs (e.g. ":free", ":extended") are excluded so each model
// is counted once.
export const countModels = (find) =>
  new Set(
    find.data.models
      .filter((m) => m.endpoint != null && !m.slug.includes(':'))
      .map((m) => m.slug)
  ).size;

// Round down to a "nice" number: nearest 100 at/above 100, nearest 10 below.
// Avoids oddly specific live counts on the homepage (e.g. 411 -> 400).
export const nice = (n) => (n >= 100 ? Math.floor(n / 100) * 100 : Math.floor(n / 10) * 10);

// Parse "<value>M+ ... Global Users" from the homepage stats section.
export const parseUsersM = (homepage) => {
  let usersM = 10; // fallback matching the current homepage
  if (homepage) {
    const m = homepage.match(/(\d+(?:\.\d+)?)M\+<\/p>[^<]*<p[^>]*>Global Users/);
    if (m) usersM = Number(m[1]);
  }
  return usersM;
};

export const computeTokensT = (rankings) => {
  let tokensT = 100; // conservative fallback
  if (rankings?.data?.length) {
    // The response contains multiple date buckets; only the latest one is
    // the trailing-month window. Summing all rows would double-count
    // stale partial buckets.
    const latest = rankings.data.reduce(
      (max, r) => (r.date > max ? r.date : max),
      rankings.data[0].date
    );
    // Canonical "tokens processed" formula (site's getTotalTokens):
    // prompt + completion, excluding reasoning/cached columns.
    const total = rankings.data
      .filter((r) => r.date === latest)
      .reduce(
        (sum, r) =>
          sum + (r.total_prompt_tokens ?? 0) + (r.total_completion_tokens ?? 0),
        0
      );
    if (total > 1e12) tokensT = Math.round(total / 1e12);
  }
  return tokensT;
};

export const buildProps = ({find, providers, rankings, homepage}) => ({
  models: {value: nice(countModels(find)), suffix: '+', label: 'Models'},
  providers: {value: nice(providers.data.length), suffix: '+', label: 'Providers'},
  tokens: {value: computeTokensT(rankings), suffix: 'T', label: 'Tokens / month'},
  users: {value: parseUsersM(homepage), suffix: 'M+', label: 'Global users'},
});

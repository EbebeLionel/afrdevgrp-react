/**
 * Daily check that keeps the Supabase project active.
 *
 * Supabase pauses free projects after about a week with little activity, which
 * takes events, reels and sign-in offline. Vercel calls this once a day (see
 * "crons" in vercel.json). It makes the same public reads a visitor would and
 * changes nothing.
 *
 * Open /api/keepalive in a browser to run it by hand. A failure answers with
 * status 503, so it also shows as an error in the Vercel logs.
 */
const TABLES = ['events', 'reels', 'profiles'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const url = process.env.REACT_APP_SUPABASE_URL;
  const key = process.env.REACT_APP_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error('keepalive: Supabase environment variables are missing');
    return res.status(500).json({ ok: false, reason: 'not configured' });
  }

  const results = await Promise.all(
    TABLES.map(async (table) => {
      try {
        const response = await fetch(`${url}/rest/v1/${table}?select=id&limit=1`, {
          headers: { apikey: key },
          signal: AbortSignal.timeout(8000),
        });
        await response.text();
        return { table, status: response.status, ok: response.ok };
      } catch (error) {
        return { table, status: 0, ok: false, error: error.name };
      }
    })
  );

  const ok = results.every((result) => result.ok);
  if (!ok) console.error('keepalive: Supabase did not answer normally', JSON.stringify(results));
  return res.status(ok ? 200 : 503).json({ ok, checkedAt: new Date().toISOString() });
};

/**
 * GET /api/auth/start
 * Redirects user to Google OAuth consent screen.
 * Requires GOOGLE_CLIENT_ID in Vercel env.
 */
export default function handler(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.status(500).send(`
      <html><body style="font-family:sans-serif;padding:40px;background:#000;color:#fff">
        <h2>⚠️ Setup needed</h2>
        <p>Set <code>GOOGLE_CLIENT_ID</code> in your Vercel environment variables first.</p>
        <p>See setup instructions at <a href="/setup" style="color:#a855f7">/setup</a></p>
      </body></html>
    `);
  }

  const host = req.headers.host || 'vibematch-six.vercel.app';
  const redirectUri = `https://${host}/api/auth/callback`;
  const scope = 'https://www.googleapis.com/auth/generative-language';

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', scope);
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent'); // Forces refresh_token to be returned

  res.redirect(302, authUrl.toString());
}

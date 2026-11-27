/**
 * GET /api/auth/callback
 * Exchanges OAuth code for access_token + refresh_token.
 * Shows the refresh_token to the user so they can save it in Vercel.
 */
export default async function handler(req, res) {
  const { code, error } = req.query;

  if (error) {
    return res.status(400).send(`
      <html><body style="font-family:sans-serif;padding:40px;background:#0a0a0a;color:#fff">
        <h2 style="color:#ef4444">❌ Authorization Failed</h2>
        <p>${error}</p>
        <a href="/api/auth/start" style="color:#a855f7">Try again</a>
      </body></html>
    `);
  }

  if (!code) {
    return res.status(400).send('Missing authorization code');
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).send('Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET env vars');
  }

  const host = req.headers.host || 'vibematch-six.vercel.app';
  const redirectUri = `https://${host}/api/auth/callback`;

  try {
    // Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokens = await tokenRes.json();

    if (!tokenRes.ok || tokens.error) {
      throw new Error(tokens.error_description || tokens.error || 'Token exchange failed');
    }

    const refreshToken = tokens.refresh_token;
    const accessToken = tokens.access_token;

    if (!refreshToken) {
      return res.status(400).send(`
        <html><body style="font-family:sans-serif;padding:40px;background:#0a0a0a;color:#fff">
          <h2 style="color:#f59e0b">⚠️ No refresh token returned</h2>
          <p>Google only returns a refresh token on first authorization. Try revoking access and re-authorizing:</p>
          <a href="https://myaccount.google.com/permissions" target="_blank" style="color:#a855f7">Revoke access here</a> then 
          <a href="/api/auth/start" style="color:#22d3ee">try again</a>
        </body></html>
      `);
    }

    // Success — show the refresh token and instructions
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>VibeMatch — Auth Success</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: -apple-system, sans-serif; background: #0a0a0a; color: #fff; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
          .card { background: #111; border: 1px solid #222; border-radius: 24px; padding: 40px; max-width: 600px; width: 100%; }
          h1 { font-size: 28px; font-weight: 900; margin-bottom: 8px; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 100px; background: #166534; color: #4ade80; font-size: 12px; font-weight: 700; margin-bottom: 24px; }
          p { color: #888; line-height: 1.6; margin-bottom: 16px; }
          .token-box { background: #000; border: 1px solid #333; border-radius: 12px; padding: 16px; font-family: monospace; font-size: 13px; word-break: break-all; color: #4ade80; margin: 16px 0; position: relative; }
          .copy-btn { position: absolute; top: 8px; right: 8px; background: #222; border: none; color: #fff; padding: 4px 10px; border-radius: 6px; cursor: pointer; font-size: 11px; }
          .step { display: flex; gap: 12px; align-items: flex-start; margin: 12px 0; }
          .step-num { width: 28px; height: 28px; border-radius: 50%; background: #a855f7; color: #fff; font-size: 12px; font-weight: 900; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
          code { background: #1a1a1a; padding: 2px 6px; border-radius: 4px; font-size: 12px; color: #a855f7; }
          .warning { background: #1c1000; border: 1px solid #854d0e; border-radius: 12px; padding: 16px; color: #fbbf24; font-size: 13px; margin-top: 16px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">✅ Authorization Successful</div>
          <h1>Riley is now permanently authorized!</h1>
          <p>Copy your <strong>Refresh Token</strong> below and save it in Vercel. This token never expires.</p>
          
          <div class="token-box" id="token">
            ${refreshToken}
            <button class="copy-btn" onclick="navigator.clipboard.writeText('${refreshToken}');this.textContent='Copied!'">Copy</button>
          </div>

          <p style="margin-top: 24px; font-size: 14px; font-weight: 700; color: #fff;">Now save it in Vercel — 2 ways:</p>

          <div class="step">
            <div class="step-num">1</div>
            <div>
              <strong>Run this command</strong> on your computer:<br/>
              <div class="token-box" style="margin-top:8px; color: #22d3ee; font-size: 12px">
                echo "${refreshToken}" | npx vercel env add GOOGLE_REFRESH_TOKEN production --force
              </div>
            </div>
          </div>

          <div class="step">
            <div class="step-num">2</div>
            <div>Then redeploy: <code>npx vercel --prod --yes</code></div>
          </div>

          <div class="warning">
            ⚠️ <strong>Keep this token secret.</strong> Anyone with this token can make Gemini API calls on your behalf. Never share it publicly.
          </div>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    console.error('OAuth callback error:', err);
    return res.status(500).send(`
      <html><body style="font-family:sans-serif;padding:40px;background:#0a0a0a;color:#fff">
        <h2 style="color:#ef4444">❌ Error</h2>
        <p>${err.message}</p>
        <a href="/api/auth/start" style="color:#a855f7">Try again</a>
      </body></html>
    `);
  }
}

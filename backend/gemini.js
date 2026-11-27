import { GoogleAuth } from 'google-auth-library';

// In-memory token cache (reused across warm invocations)
let cachedToken = null;
let tokenExpiry = 0;
let googleAuth = null;

async function getAccessToken() {
  const now = Date.now();
  if (cachedToken && now < tokenExpiry - 5 * 60 * 1000) return cachedToken;

  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '';
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN || '';
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const apiKey = process.env.GEMINI_API_KEY || '';

  // ── 1. Service Account (best, permanent) ────────────────────────────────
  if (serviceAccountJson) {
    try {
      if (!googleAuth) {
        googleAuth = new GoogleAuth({
          credentials: JSON.parse(serviceAccountJson),
          scopes: ['https://www.googleapis.com/auth/generative-language'],
        });
      }
      const client = await googleAuth.getClient();
      const tokenRes = await client.getAccessToken();
      cachedToken = { token: tokenRes.token, type: 'oauth' };
      tokenExpiry = now + 55 * 60 * 1000;
      return cachedToken;
    } catch (e) {
      console.error('Service account error:', e.message);
    }
  }

  // ── 2. Refresh Token (permanent — auto-renews every hour) ─────────────
  if (refreshToken && clientId && clientSecret) {
    try {
      const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }),
      });
      const data = await res.json();
      if (data.access_token) {
        cachedToken = { token: data.access_token, type: 'oauth' };
        tokenExpiry = now + 55 * 60 * 1000;
        console.log('✅ Refreshed access token via refresh token');
        return cachedToken;
      }
      console.error('Refresh token error:', data);
    } catch (e) {
      console.error('Refresh token fetch error:', e.message);
    }
  }

  // ── 3. Direct API Key (AIzaSy... — permanent) ────────────────────────
  if (apiKey && apiKey.startsWith('AIza')) {
    return { token: apiKey, type: 'apikey' };
  }

  // ── 4. OAuth access token fallback (AQ./ya29. — expires ~1h) ──────────
  if (apiKey) {
    return { token: apiKey, type: 'oauth' };
  }

  return null;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const auth = await getAccessToken();
  if (!auth) {
    return res.status(503).json({ error: 'Service temporarily unavailable.' });
  }

  const { messages, systemPrompt } = req.body || {};
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    let url;

    if (auth.type === 'apikey') {
      url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-live-2.5-flash-native-audio:generateContent?key=${auth.token}`;
    } else {
      headers['Authorization'] = `Bearer ${auth.token}`;
      url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-live-2.5-flash-native-audio:generateContent';
    }

    const body = {
      contents: messages,
      generationConfig: { temperature: 0.85, maxOutputTokens: 300, topP: 0.95 },
    };
    if (systemPrompt) {
      body.system_instruction = { parts: [{ text: systemPrompt }] };
    }

    const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    const data = await response.json();

    if (!response.ok) {
      const errMsg = data?.error?.message || 'Gemini API error';
      console.error('Gemini error:', errMsg);
      if (response.status === 401) {
        // Clear cache so next request re-fetches
        cachedToken = null; tokenExpiry = 0;
        return res.status(503).json({ error: 'Refreshing connection. Please try again.' });
      }
      return res.status(response.status).json({ error: errMsg });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return res.status(200).json({ text });
  } catch (err) {
    console.error('Proxy error:', err);
    return res.status(500).json({ error: 'Please try again.' });
  }
}

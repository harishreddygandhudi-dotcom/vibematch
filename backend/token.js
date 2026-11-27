export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  
  try {
    const token = process.env.GROQ_API_KEY || "";
    if (!token) {
      return res.status(200).json({ token: "demo-mode", message: "Key not configured. Running in demo mode." });
    }
    return res.status(200).json({ token });
  } catch (err) {
    console.error('Token API error:', err);
    return res.status(500).json({ error: 'Internal error.' });
  }
}

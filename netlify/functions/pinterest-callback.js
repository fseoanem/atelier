// Recibe el "code" de Pinterest, lo cambia por un access token (usa el client secret,
// que solo vive server-side) y lo guarda en Supabase para que quede disponible
// desde cualquier dispositivo, igual que el resto de los datos de la app.

const SB_URL = 'https://alptcinuozcuuhpyhzgi.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFscHRjaW51b3pjdXVocHloemdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyMTkxODQsImV4cCI6MjA4OTc5NTE4NH0.eMW29TrdKYlnXGi7Nad3_1KTKMm2yOLua80Je5yQCHY';

async function sbSetServer(key, value) {
  await fetch(`${SB_URL}/rest/v1/atelier_data?on_conflict=key`, {
    method: 'POST',
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates'
    },
    body: JSON.stringify({ key, value })
  });
}

exports.handler = async (event) => {
  const params = event.queryStringParameters || {};
  const siteUrl = process.env.URL || `https://${event.headers.host}`;

  if (params.error || !params.code) {
    return { statusCode: 302, headers: { Location: `${siteUrl}/?pinterest=error` }, body: '' };
  }

  try {
    const clientId = process.env.PINTEREST_CLIENT_ID;
    const clientSecret = process.env.PINTEREST_CLIENT_SECRET;
    const redirectUri = `${siteUrl}/.netlify/functions/pinterest-callback`;
    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const tokenRes = await fetch('https://api.pinterest.com/v5/oauth/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: params.code,
        redirect_uri: redirectUri
      })
    });

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || !tokenData.access_token) {
      return { statusCode: 302, headers: { Location: `${siteUrl}/?pinterest=error` }, body: '' };
    }

    await sbSetServer('pinterest_token', {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token || null,
      expires_in: tokenData.expires_in || null,
      obtained_at: Date.now()
    });

    return { statusCode: 302, headers: { Location: `${siteUrl}/?pinterest=connected` }, body: '' };
  } catch (e) {
    return { statusCode: 302, headers: { Location: `${siteUrl}/?pinterest=error` }, body: '' };
  }
};

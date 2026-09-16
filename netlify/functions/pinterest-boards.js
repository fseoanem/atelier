// Lista los tableros de Pinterest de la usuaria. Se llama desde el navegador
// como same-origin (mismo sitio), así que no hay problema de CORS: esta función
// es la que le habla a Pinterest server-to-server con el token guardado.

const SB_URL = 'https://alptcinuozcuuhpyhzgi.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFscHRjaW51b3pjdXVocHloemdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyMTkxODQsImV4cCI6MjA4OTc5NTE4NH0.eMW29TrdKYlnXGi7Nad3_1KTKMm2yOLua80Je5yQCHY';

async function sbGetServer(key) {
  const res = await fetch(`${SB_URL}/rest/v1/atelier_data?key=eq.${encodeURIComponent(key)}&select=value`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return rows && rows.length > 0 ? rows[0].value : null;
}

exports.handler = async () => {
  const token = await sbGetServer('pinterest_token');

  if (!token || !token.access_token) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'reauth_required' }) };
  }

  try {
    const res = await fetch('https://api.pinterest.com/v5/boards?page_size=100', {
      headers: { Authorization: `Bearer ${token.access_token}` }
    });

    if (res.status === 401) {
      return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'reauth_required' }) };
    }

    if (!res.ok) {
      return { statusCode: 502, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'pinterest_api_error' }) };
    }

    const data = await res.json();
    const boards = (data.items || []).map((b) => ({ id: b.id, name: b.name }));

    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ boards }) };
  } catch (e) {
    return { statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'server_error' }) };
  }
};

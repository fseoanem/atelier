// Trae los pines (título + descripción) de los tableros que la usuaria eligió,
// para usarlos como inspiración de estilo en el prompt de generación de outfits.
// Se recorta la cantidad de pines por tablero para no inflar el prompt.

const SB_URL = 'https://alptcinuozcuuhpyhzgi.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFscHRjaW51b3pjdXVocHloemdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyMTkxODQsImV4cCI6MjA4OTc5NTE4NH0.eMW29TrdKYlnXGi7Nad3_1KTKMm2yOLua80Je5yQCHY';
const PINS_PER_BOARD = 8;

async function sbGetServer(key) {
  const res = await fetch(`${SB_URL}/rest/v1/atelier_data?key=eq.${encodeURIComponent(key)}&select=value`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return rows && rows.length > 0 ? rows[0].value : null;
}

exports.handler = async (event) => {
  const boardsParam = (event.queryStringParameters || {}).boards;
  if (!boardsParam) {
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pins: [] }) };
  }
  const boardIds = boardsParam.split(',').map((s) => s.trim()).filter(Boolean);

  const token = await sbGetServer('pinterest_token');
  if (!token || !token.access_token) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'reauth_required' }) };
  }

  const pins = [];
  try {
    for (const boardId of boardIds) {
      const res = await fetch(`https://api.pinterest.com/v5/boards/${encodeURIComponent(boardId)}/pins?page_size=${PINS_PER_BOARD}`, {
        headers: { Authorization: `Bearer ${token.access_token}` }
      });

      if (res.status === 401) {
        return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'reauth_required' }) };
      }
      if (!res.ok) continue;

      const data = await res.json();
      for (const p of (data.items || []).slice(0, PINS_PER_BOARD)) {
        pins.push({ title: p.title || '', description: p.description || '' });
      }
    }

    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pins }) };
  } catch (e) {
    return { statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'server_error' }) };
  }
};

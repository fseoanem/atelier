// Redirige a la usuaria a la pantalla de autorización de Pinterest.
exports.handler = async (event) => {
  const clientId = process.env.PINTEREST_CLIENT_ID;
  const siteUrl = process.env.URL || `https://${event.headers.host}`;
  const redirectUri = `${siteUrl}/.netlify/functions/pinterest-callback`;
  const scope = 'boards:read,pins:read';
  const state = Math.random().toString(36).slice(2);

  if (!clientId) {
    return {
      statusCode: 500,
      body: 'Falta configurar PINTEREST_CLIENT_ID en las variables de entorno de Netlify.'
    };
  }

  const authUrl = `https://www.pinterest.com/oauth/?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&state=${state}`;

  return {
    statusCode: 302,
    headers: { Location: authUrl },
    body: ''
  };
};

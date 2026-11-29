const express = require('express');
const axios = require('axios');
const app = express();

app.get('/', (req, res) => {
  res.send('API en ligne !');
});

// NEW: Get users from Microsoft Graph
app.get('/users', async (req, res) => {
  try {
    // 1. Get token from Microsoft
    const params = new URLSearchParams();
    params.append('client_id', process.env.CLIENT_ID);
    params.append('client_secret', process.env.CLIENT_SECRET);
    params.append('scope', 'https://graph.microsoft.com/.default');
    params.append('grant_type', 'client_credentials');

    const tokenRes = await axios.post(
      `https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/token`,
      params
    );
    const token = tokenRes.data.access_token;

    // 2. Call Graph
    const result = await axios.get('https://graph.microsoft.com/v1.0/users', {
      headers: { Authorization: `Bearer ${token}` }
    });

    res.json(result.data);
  } catch (error) {
    res.status(500).json({ error: error.response?.data || error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Serveur sur ' + PORT));
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let items = [
  { id: 1, name: 'Premier élément', done: true },
  { id: 2, name: 'Deuxième élément', done: false },
  { id: 3, name: 'Troisième élément', done: false },
];
let nextId = 4;

let registrations = [];
let nextRegistrationId = 1;

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'API en ligne. Teste /api/health' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), env_loaded: !!process.env.GOOGLE_GENERATIVE_AI_API_KEY, time: new Date().toISOString() });
});

app.get('/api/items', (req, res) => {
  res.json(items);
});

app.get('/api/items/:id', (req, res) => {
  const item = items.find((entry) => entry.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Élément introuvable' });
  res.json(item);
});

app.post('/api/items', (req, res) => {
  const { name } = req.body || {};
  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'Le champ name est requis' });
  }
  const item = { id: nextId++, name: name.trim(), done: false };
  items.push(item);
  res.status(201).json(item);
});

app.put('/api/items/:id', (req, res) => {
  const item = items.find((entry) => entry.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Élément introuvable' });
  const { name, done } = req.body || {};
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Le champ name doit être une chaîne non vide' });
    }
    item.name = name.trim();
  }
  if (done !== undefined) {
    if (typeof done !== 'boolean') {
      return res.status(400).json({ error: 'Le champ done doit être un booléen' });
    }
    item.done = done;
  }
  res.json(item);
});

app.delete('/api/items/:id', (req, res) => {
  const index = items.findIndex((entry) => entry.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Élément introuvable' });
  const [removed] = items.splice(index, 1);
  res.json(removed);
});

app.post('/api/registrations', (req, res) => {
  const { firstName, lastName, program } = req.body || {};
  if (![firstName, lastName, program].every((value) => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'Le prénom, le nom et la filière sont requis.' });
  }
  const registration = {
    id: nextRegistrationId++,
    firstName: firstName.trim().slice(0, 80),
    lastName: lastName.trim().slice(0, 80),
    program: program.trim().slice(0, 120),
  };
  registrations.unshift(registration);
  res.status(201).json(registration);
});

app.get('/api/registrations', (req, res) => {
  res.json(registrations);
});

app.delete('/api/registrations/:id', (req, res) => {
  const index = registrations.findIndex((entry) => entry.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Inscription introuvable' });
  const [removed] = registrations.splice(index, 1);
  res.json(removed);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route introuvable' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log('GOOGLE_GENERATIVE_AI_API_KEY chargée ?', !!process.env.GOOGLE_GENERATIVE_AI_API_KEY);
});

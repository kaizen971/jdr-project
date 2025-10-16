require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Connection à MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ Connecté à MongoDB'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Routes
const characterRoutes = require('./routes/character');
const eventRoutes = require('./routes/event');
const storyRoutes = require('./routes/story');
const itemRoutes = require('./routes/item');
const multiplayerRoutes = require('./routes/multiplayer');

app.use('/api/characters', characterRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/multiplayer', multiplayerRoutes);

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend JDR opérationnel' });
});

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});

// Démarrage du cron job pour génération d'événements quotidiens
require('./services/eventGenerator');
